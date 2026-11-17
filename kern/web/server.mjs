// Web-Dienst im Betrieb: liefert die gebaute Oberfläche (dist/) aus und reicht /api/* an die API
// weiter, die nur intern erreichbar ist (API_INTERN_ADRESSE). Ohne Zusatzpakete, nur Node.
//
//   GET /gesund   Healthcheck des Web-Dienstes selbst (für Coolify)
//   /api/*        → API, mit der Adresse der Besucherin bzw. des Besuchers im Kopf x-besucher-ip
//   alles andere  → Datei aus dist/ oder index.html (die Oberfläche regelt die Adressen selbst)

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ordner = resolve(fileURLToPath(new URL('.', import.meta.url)), 'dist');
const port = Number(process.env.PORT || 3000);
const apiAdresse = new URL(process.env.API_INTERN_ADRESSE || 'http://localhost:3001');

if (!existsSync(join(ordner, 'index.html'))) {
  console.error('dist/index.html fehlt. Erst bauen: npm run build:web');
  process.exit(1);
}

const TYPEN = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const SICHERHEIT = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000',
};

// Kopfzeilen, die nicht weitergereicht werden (gelten nur für eine Verbindung).
const NICHT_WEITERREICHEN = new Set(['connection', 'keep-alive', 'proxy-connection', 'transfer-encoding', 'upgrade', 'host', 'x-besucher-ip']);

function besucherIp(anfrage) {
  // Coolify (Traefik) hängt die Adresse, von der die Verbindung kommt, HINTEN an X-Forwarded-For an.
  // Nur dieser letzte Eintrag ist vertrauenswürdig; die vorderen kann jeder Besucher selbst
  // mitschicken und so die Bremse je Adresse umgehen (Sicherheitsprüfung 17.11.2026).
  // Steht ein weiterer Proxy vor Traefik (z. B. ein CDN), ist das hier dessen Adresse.
  const weitergeleitet = anfrage.headers['x-forwarded-for'];
  const eintraege = (Array.isArray(weitergeleitet) ? weitergeleitet.join(',') : weitergeleitet ?? '').split(',').map((e) => e.trim()).filter(Boolean);
  return eintraege.at(-1) || anfrage.socket.remoteAddress || 'unbekannt';
}

function weiterreichen(anfrage, antwort) {
  const kopf = {};
  for (const [name, wert] of Object.entries(anfrage.headers)) {
    if (!NICHT_WEITERREICHEN.has(name.toLowerCase())) kopf[name] = wert;
  }
  kopf['x-besucher-ip'] = besucherIp(anfrage);
  kopf['x-forwarded-proto'] = anfrage.headers['x-forwarded-proto'] || 'https';
  kopf.host = apiAdresse.host;

  const senden = apiAdresse.protocol === 'https:' ? httpsRequest : httpRequest;
  const weiter = senden(
    {
      protocol: apiAdresse.protocol,
      hostname: apiAdresse.hostname,
      port: apiAdresse.port,
      method: anfrage.method,
      path: anfrage.url,
      headers: kopf,
      timeout: 60_000,
    },
    (apiAntwort) => {
      const antwortKopf = { ...apiAntwort.headers };
      for (const name of Object.keys(antwortKopf)) if (NICHT_WEITERREICHEN.has(name)) delete antwortKopf[name];
      antwort.writeHead(apiAntwort.statusCode ?? 502, antwortKopf);
      apiAntwort.pipe(antwort);
    },
  );
  weiter.on('timeout', () => weiter.destroy(new Error('Zeitüberschreitung')));
  weiter.on('error', (fehler) => {
    console.error(`API nicht erreichbar (${apiAdresse.origin}): ${fehler.message}`);
    if (!antwort.headersSent) {
      antwort.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
      antwort.end(JSON.stringify({ statusCode: 502, message: 'Die Plattform ist gerade nicht erreichbar. Bitte versuche es gleich noch einmal.' }));
    } else {
      antwort.destroy();
    }
  });
  anfrage.pipe(weiter);
}

function datei(anfrage, antwort) {
  const pfad = decodeURIComponent(new URL(anfrage.url, 'http://x').pathname);
  let ziel = resolve(ordner, normalize(`.${pfad}`));
  if (ziel !== ordner && !ziel.startsWith(ordner + sep)) {
    antwort.writeHead(400).end();
    return;
  }
  let gefunden = existsSync(ziel) && statSync(ziel).isFile();
  if (!gefunden) {
    // Unbekannte Datei unter /assets/ ist ein echter 404, sonst übernimmt die Oberfläche die Adresse.
    if (pfad.startsWith('/assets/')) {
      antwort.writeHead(404, SICHERHEIT).end();
      return;
    }
    ziel = join(ordner, 'index.html');
    gefunden = true;
  }
  const istIndex = ziel.endsWith(`${sep}index.html`);
  antwort.writeHead(200, {
    ...SICHERHEIT,
    'Content-Type': TYPEN[extname(ziel)] ?? 'application/octet-stream',
    // Dateien unter assets/ haben einen Hash im Namen und ändern sich nie.
    'Cache-Control': istIndex ? 'no-cache' : pfad.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600',
  });
  if (anfrage.method === 'HEAD') antwort.end();
  else createReadStream(ziel).pipe(antwort);
}

const server = createServer((anfrage, antwort) => {
  const url = anfrage.url ?? '/';
  if (url === '/gesund') {
    antwort.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok');
    return;
  }
  if (url === '/api' || url.startsWith('/api/')) {
    weiterreichen(anfrage, antwort);
    return;
  }
  if (anfrage.method !== 'GET' && anfrage.method !== 'HEAD') {
    antwort.writeHead(405).end();
    return;
  }
  datei(anfrage, antwort);
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Web läuft auf Port ${port}, API unter ${apiAdresse.origin}`);
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
