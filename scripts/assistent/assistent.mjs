// Assistent neben dem Chat. Während der Einrichtung zeigt er, was gerade zu tun ist (Anleitung,
// Stand der Etappen, Felder für Zugänge). Danach wird er zur Werkstatt: Rahmen für Module
// (gestaltung/), Module im Repo mit Stand und Verbindungen, und was beim Bau eines Moduls passiert.
//
//   npm run assistent                    startet die Seite auf http://localhost:4321
//                                        (in der Claude-Desktop-App: Vorschau „assistent“ aus .claude/launch.json)
//   npm run assistent:zeige -- --art du --etappe D --titel "Coolify vorbereiten" --anleitung coolify-api-token
//                              [--aufgabe "…" --aufgabe "…"] [--zugang COOLIFY_URL --zugang COOLIFY_TOKEN]
//                              [--hinweis "…"] [--dauer "ca. 5 Minuten"] [--fertig-wenn "…"]
//
// Art des Schritts (was die Person gerade tun soll, oben groß und farbig):
//   du      Du bist dran: Aufgaben abarbeiten, Felder ausfüllen
//   frage   Claude hat dir im Chat eine Frage gestellt
//   claude  Claude arbeitet, du musst nichts tun (mit --dauer)
//   info    Nur zur Info, nichts zu tun
//   fertig  Schritt erledigt
//   npm run assistent:zeige -- --etappe F --titel "Gestaltung" --vorschau   zeigt die Vorschau der Gestaltung
//   npm run assistent:zeige -- --modul angebote --schritt 6 --art claude --titel "Seite Angebot anlegen"
//                              Modulbau in der Werkstatt (Schritte 1 bis 8 wie in /neues-modul)
//   npm run assistent:zeige -- --leeren  zurück zur Übersicht
//
// Ausnahme von der Regel „auf dem Arbeitsrechner läuft kein Server“: Das hier ist nicht die
// Plattform, sondern ein Hilfsmittel nur für die Einrichtung, erreichbar nur vom eigenen Rechner.
//
// Sicherheit:
// - lauscht nur auf 127.0.0.1
// - nimmt nur Anfragen an, deren Host localhost bzw. 127.0.0.1 mit diesem Port ist (gegen DNS-Rebinding)
// - schreibende Anfragen nur mit eigenem Kopf X-Assistent und passendem Origin; fremde Webseiten
//   können das ohne Freigabe (CORS) nicht senden
// - Zugänge werden nur geschrieben, nie ausgelesen; die Seite erfährt nur „eingetragen“ oder „fehlt“
// - nichts wird protokolliert, was einen Wert enthält

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir, userInfo } from 'node:os';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { argumente } from '../einrichten/lib/werkzeug.mjs';
import { zuHtml } from '../lib/markdown.mjs';
import { standLesen } from '../lib/plattform-stand.mjs';
import { aehnlicheDaten, tabellenLesen } from '../lib/schnittstellen.mjs';
import { BEKANNT, lesen, setzen } from '../lib/zugaenge.mjs';

const wurzel = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const anleitungen = join(wurzel, 'docs', 'anleitungen');
const statusDatei = join(wurzel, '.claude', 'assistent-status.json');
const PORT = Number(process.env.ASSISTENT_PORT || 4321);
const befehl = process.argv[2] ?? 'start';

function statusLesen() {
  try {
    return JSON.parse(readFileSync(statusDatei, 'utf8'));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- Steuerung durch Claude

if (befehl === 'zeige') {
  const a = argumente(process.argv.slice(3));
  mkdirSync(dirname(statusDatei), { recursive: true });
  if (a.leeren) {
    writeFileSync(statusDatei, 'null\n');
    console.log('Assistent zeigt wieder die Übersicht.');
    process.exit(0);
  }
  // mehrere --zugang und --aufgabe erlauben
  const zugaenge = [];
  const aufgaben = [];
  const liste = process.argv.slice(3);
  liste.forEach((w, i) => w === '--zugang' && liste[i + 1] && zugaenge.push(liste[i + 1]));
  liste.forEach((w, i) => w === '--aufgabe' && liste[i + 1] && aufgaben.push(liste[i + 1]));
  const ARTEN = ['du', 'frage', 'claude', 'info', 'fertig'];
  if (a.art && !ARTEN.includes(a.art)) { console.error(`--art ist eins von: ${ARTEN.join(', ')}`); process.exit(1); }
  // Ohne --art: Gibt es etwas zu tun (Felder, Aufgaben, SSH-Schlüssel), ist die Person dran, sonst Info.
  const art = a.art ?? (zugaenge.length || aufgaben.length || a['ssh-schluessel'] ? 'du' : 'info');
  for (const z of zugaenge) if (!/^[A-Z][A-Z0-9_]*$/.test(z)) { console.error(`Ungültiger Name: ${z}`); process.exit(1); }
  if (a.anleitung && !existsSync(join(anleitungen, `${a.anleitung}.md`))) {
    console.error(`Anleitung docs/anleitungen/${a.anleitung}.md gibt es nicht.`);
    process.exit(1);
  }
  if (a.modul !== undefined && !/^[a-z][a-z0-9-]*$/.test(String(a.modul))) { console.error('--modul ist die id des Moduls, z. B. angebote'); process.exit(1); }
  const schritt = a.schritt !== undefined ? Number(a.schritt) : null;
  if (schritt !== null && !(schritt >= 1 && schritt <= 8)) { console.error('--schritt ist 1 bis 8 (wie die Abschnitte in /neues-modul)'); process.exit(1); }
  const status = {
    art,
    modul: typeof a.modul === 'string' ? a.modul : null,
    modulName: typeof a['modul-name'] === 'string' ? a['modul-name'] : null,
    schritt,
    aufgaben,
    dauer: typeof a.dauer === 'string' ? a.dauer : null,
    fertigWenn: typeof a['fertig-wenn'] === 'string' ? a['fertig-wenn'] : null,
    sshSchluessel: Boolean(a['ssh-schluessel']),
    vorschau: Boolean(a.vorschau),
    etappe: typeof a.etappe === 'string' ? a.etappe : null,
    titel: typeof a.titel === 'string' ? a.titel : null,
    anleitung: typeof a.anleitung === 'string' ? a.anleitung : null,
    hinweis: typeof a.hinweis === 'string' ? a.hinweis : null,
    zugaenge,
    seit: new Date().toISOString(),
  };
  writeFileSync(statusDatei, `${JSON.stringify(status, null, 2)}\n`);
  console.log(`Assistent zeigt [${art}]: ${status.titel ?? status.anleitung ?? 'Übersicht'}${zugaenge.length ? `, Felder für ${zugaenge.join(', ')}` : ''}${aufgaben.length ? `, ${aufgaben.length} Aufgaben` : ''}.`);
  process.exit(0);
}

if (befehl !== 'start') {
  console.log('Aufruf: npm run assistent | npm run assistent:zeige -- --etappe … --titel … --anleitung … [--zugang NAME] [--hinweis …] | --leeren');
  process.exit(0);
}

// ---------------------------------------------------------------- Server

const SSH_DATEI = join(homedir(), '.ssh', 'id_ed25519');

/** Legt einen Wert in die Zwischenablage, ohne ihn irgendwo anzuzeigen. */
function zwischenablage(wert) {
  const befehle =
    process.platform === 'win32'
      ? [['powershell', ['-NoProfile', '-Command', '$input | Set-Clipboard']]]
      : process.platform === 'darwin'
        ? [['pbcopy', []]]
        : [['wl-copy', []], ['xclip', ['-selection', 'clipboard']]];
  return befehle.some(([cmd, args]) => spawnSync(cmd, args, { input: wert }).status === 0);
}

/** Schreibende Anfragen nur von der eigenen Seite. */
function eigeneSeite(anfrage) {
  return anfrage.headers['x-assistent'] === '1' && ERLAUBTE_ORIGINS.has(anfrage.headers.origin ?? '');
}

const ERLAUBTE_HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);
const ERLAUBTE_ORIGINS = new Set([`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`]);
const SCHRIFT_TYPEN = { '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const TYPEN = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const SICHERHEIT = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
};

function json(antwort, status, daten) {
  antwort.writeHead(status, { ...SICHERHEIT, 'Content-Type': 'application/json; charset=utf-8' });
  antwort.end(JSON.stringify(daten));
}

function lesenText(datei) {
  try {
    return readFileSync(datei, 'utf8');
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- Werkstatt: Rahmen, Module, Verbindungen

/** Markdown aus gestaltung/ als HTML. Kommentare (Platzhalter der Vorlage) fallen weg. */
function rahmenText(datei) {
  const text = lesenText(join(wurzel, 'gestaltung', datei));
  if (!text) return null;
  // Titel und Einleitung der Datei weglassen: Die Karte hat einen eigenen Titel. Ab dem ersten Abschnitt (## …).
  const ab = text.search(/^## /m);
  const ohne = (ab >= 0 ? text.slice(ab) : text).replace(/<!--[\s\S]*?-->/g, '');
  // Ausgefüllt, sobald keine Platzhalter der Vorlage (<!-- … -->) mehr drinstehen.
  const offen = (text.match(/<!--/g) ?? []).length;
  return { html: zuHtml(ohne, '/vorschau'), ausgefuellt: offen === 0, offen };
}

function jsonLesen(datei, standard) {
  try {
    return JSON.parse(readFileSync(datei, 'utf8'));
  } catch {
    return standard;
  }
}

/** Module im Repo, mit Stand aus sperre.json und HISTORIE.md (nicht gebaut, nur gelesen). */
function moduleLesen() {
  const ordner = join(wurzel, 'module');
  if (!existsSync(ordner)) return [];
  return readdirSync(ordner, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('_') && !e.name.startsWith('.'))
    .map((e) => {
      const id = e.name;
      const manifest = lesenText(join(ordner, id, 'modul.ts')) ?? '';
      const feld = (name) => manifest.match(new RegExp(String.raw`\b${name}:\s*(['"\x60])((?:(?!\1).)*)\1`))?.[2] ?? null;
      const historie = (lesenText(join(ordner, id, 'HISTORIE.md')) ?? '').split(/\r?\n/).filter((z) => z.startsWith('- ')).map((z) => z.slice(2).trim());
      return {
        id,
        name: feld('name') ?? id,
        beschreibung: feld('beschreibung') ?? '',
        gesperrtAm: jsonLesen(join(ordner, id, 'sperre.json'), null)?.gesperrtAm ?? null,
        zuletzt: historie[0] ?? null,
      };
    })
    .sort((x, y) => x.name.localeCompare(y.name, 'de'));
}

function werkstatt() {
  const module = moduleLesen();
  const verbindungen = jsonLesen(join(wurzel, 'docs', 'schnittstellen.json'), { schnittstellen: {}, ereignisse: {} });
  const tabellen = module.flatMap((m) => {
    const text = lesenText(join(wurzel, 'module', m.id, 'api', 'daten.prisma'));
    return text ? tabellenLesen(m.id, text) : [];
  });
  const geprueft = jsonLesen(join(wurzel, 'docs', 'verbindungen-geprueft.json'), []);
  return {
    unternehmen: rahmenText('unternehmen.md'),
    styleguide: rahmenText('styleguide.md'),
    plattform: jsonLesen(join(wurzel, 'gestaltung', 'plattform.json'), null),
    module,
    verbindungen,
    hinweise: aehnlicheDaten(tabellen, Array.isArray(geprueft) ? geprueft : []).map((f) => ({ a: f.a.modul, b: f.b.modul, tabellen: `${f.a.kurz} und ${f.b.kurz}`, grund: f.grund })),
  };
}

function stand() {
  const status = statusLesen();
  const werte = lesen();
  const namen = new Set([...Object.keys(BEKANNT), ...(status?.zugaenge ?? [])]);
  let anleitung = null;
  if (status?.anleitung) {
    const text = lesenText(join(anleitungen, `${status.anleitung}.md`));
    if (text) anleitung = zuHtml(text, '/anleitungen');
  }
  return {
    status,
    anleitung,
    sshSchluessel: existsSync(SSH_DATEI),
    plattform: standLesen(lesenText(join(wurzel, 'docs', 'plattform.md')), lesenText(join(wurzel, 'docs', 'pflichtpunkte.md'))),
    zugaenge: [...namen].map((n) => ({ name: n, erklaerung: BEKANNT[n] ?? null, eingetragen: Boolean(werte[n]) })),
    werkstatt: werkstatt(),
  };
}

function koerper(anfrage) {
  return new Promise((fertig, fehler) => {
    let daten = '';
    anfrage.on('data', (teil) => {
      daten += teil;
      if (daten.length > 20_000) {
        fehler(new Error('zu groß'));
        anfrage.destroy();
      }
    });
    anfrage.on('end', () => fertig(daten));
  });
}

/** Dateien für die Vorschau der Gestaltung. Nur feste Orte, nur lesend. */
function vorschauDatei(pfad) {
  const gestaltung = join(wurzel, 'gestaltung');
  const fest = {
    '/vorschau': [join(dirname(fileURLToPath(import.meta.url)), 'vorschau.html'), 'text/html; charset=utf-8'],
    '/vorschau/kern.css': [join(wurzel, 'kern', 'web', 'src', 'ui', 'stil.css'), 'text/css; charset=utf-8'],
    '/vorschau/thema.css': [join(gestaltung, 'thema.css'), 'text/css; charset=utf-8'],
    '/vorschau/plattform.json': [join(gestaltung, 'plattform.json'), 'application/json; charset=utf-8'],
  };
  if (fest[pfad]) {
    const [datei, typ] = fest[pfad];
    if (pfad === '/vorschau/plattform.json' && !existsSync(datei)) return { typ, inhalt: '{}' };
    return existsSync(datei) ? { typ, inhalt: readFileSync(datei) } : null;
  }
  // Stand für das automatische Neuladen: Änderungszeiten der Dateien
  if (pfad === '/vorschau/stand') {
    const zeiten = Object.values(fest).map(([d]) => (existsSync(d) ? statSync(d).mtimeMs : 0));
    return { typ: 'application/json; charset=utf-8', inhalt: JSON.stringify(zeiten.join('-')) };
  }
  if (pfad.startsWith('/vorschau/schriften/')) {
    const ziel = resolve(gestaltung, 'schriften', normalize(decodeURIComponent(pfad.slice('/vorschau/schriften/'.length))));
    const typ = SCHRIFT_TYPEN[extname(ziel).toLowerCase()];
    if (!ziel.startsWith(join(gestaltung, 'schriften') + sep) || !typ || !existsSync(ziel)) return null;
    return { typ, inhalt: readFileSync(ziel) };
  }
  const logo = pfad.match(/^\/vorschau\/logo\/(hell|dunkel)$/);
  if (logo) {
    for (const endung of ['svg', 'png', 'webp', 'jpg']) {
      const datei = join(gestaltung, `logo-${logo[1]}.${endung}`);
      if (existsSync(datei)) return { typ: TYPEN[`.${endung}`], inhalt: readFileSync(datei) };
    }
  }
  return null;
}

const server = createServer(async (anfrage, antwort) => {
  if (!ERLAUBTE_HOSTS.has(anfrage.headers.host ?? '')) {
    antwort.writeHead(421).end();
    return;
  }
  const url = new URL(anfrage.url ?? '/', `http://${anfrage.headers.host}`);

  if (anfrage.method === 'GET' && url.pathname === '/') {
    antwort.writeHead(200, { ...SICHERHEIT, 'Content-Type': 'text/html; charset=utf-8' });
    antwort.end(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'seite.html')));
    return;
  }

  // Über Digitalmacher-OS: Herausgeber, Förderer, Haftungsausschluss
  if (anfrage.method === 'GET' && url.pathname === '/ueber') {
    antwort.writeHead(200, { ...SICHERHEIT, 'Content-Type': 'text/html; charset=utf-8' });
    antwort.end(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'ueber.html')));
    return;
  }
  if (anfrage.method === 'GET' && url.pathname === '/api/haftungsausschluss') {
    const text = lesenText(join(wurzel, 'docs', 'haftungsausschluss.md')) ?? '';
    // Nur der Wortlaut ab der ersten Trennlinie; die Zeilen davor erklären die Datei für das Repo.
    json(antwort, 200, { html: zuHtml(text.split(/\r?\n---\r?\n/).slice(1).join('\n\n'), '/anleitungen') });
    return;
  }

  if (anfrage.method === 'GET' && url.pathname === '/api/stand') {
    json(antwort, 200, stand());
    return;
  }

  // Liste aller Anleitungen mit Titel (erste Überschrift), für „Alle Anleitungen“
  if (anfrage.method === 'GET' && url.pathname === '/api/anleitungen') {
    const liste = readdirSync(anleitungen)
      .filter((n) => n.endsWith('.md') && n !== 'README.md')
      .map((n) => ({ name: n.replace(/\.md$/, ''), titel: (lesenText(join(anleitungen, n)) ?? '').match(/^#\s+(.+)$/m)?.[1] ?? n }))
      .sort((x, y) => x.titel.localeCompare(y.titel, 'de'));
    json(antwort, 200, liste);
    return;
  }

  if (anfrage.method === 'GET' && url.pathname.startsWith('/api/anleitung/')) {
    const name = url.pathname.slice('/api/anleitung/'.length);
    const text = /^[a-z0-9-]+$/.test(name) ? lesenText(join(anleitungen, `${name}.md`)) : null;
    if (!text) return json(antwort, 404, { fehler: 'Anleitung nicht gefunden' });
    json(antwort, 200, { html: zuHtml(text, '/anleitungen') });
    return;
  }

  // Schriften und Logo des Assistenten (scripts/assistent/medien)
  if (anfrage.method === 'GET' && url.pathname.startsWith('/medien/')) {
    const ordner = join(dirname(fileURLToPath(import.meta.url)), 'medien');
    const ziel = resolve(ordner, normalize(decodeURIComponent(url.pathname.slice('/medien/'.length))));
    const typ = SCHRIFT_TYPEN[extname(ziel).toLowerCase()] ?? TYPEN[extname(ziel).toLowerCase()];
    if (!ziel.startsWith(ordner + sep) || !typ || !existsSync(ziel)) {
      antwort.writeHead(404, SICHERHEIT).end();
      return;
    }
    antwort.writeHead(200, { ...SICHERHEIT, 'Content-Type': typ, 'Cache-Control': 'max-age=3600' });
    antwort.end(readFileSync(ziel));
    return;
  }

  // ---------- Vorschau der Gestaltung: Grunddesign des Kerns + gestaltung/thema.css + Farben aus gestaltung/plattform.json
  if (anfrage.method === 'GET' && url.pathname.startsWith('/vorschau')) {
    const vorschau = vorschauDatei(url.pathname);
    if (!vorschau) {
      antwort.writeHead(404, SICHERHEIT).end();
      return;
    }
    antwort.writeHead(200, { ...SICHERHEIT, 'Content-Type': vorschau.typ });
    antwort.end(vorschau.inhalt);
    return;
  }

  // Bilder und Videos der Anleitungen (nur aus docs/anleitungen)
  if (anfrage.method === 'GET' && url.pathname.startsWith('/anleitungen/')) {
    const ziel = resolve(anleitungen, normalize(decodeURIComponent(url.pathname.slice('/anleitungen/'.length))));
    if (!ziel.startsWith(anleitungen + sep) || !TYPEN[extname(ziel).toLowerCase()] || !existsSync(ziel) || !statSync(ziel).isFile()) {
      antwort.writeHead(404, SICHERHEIT).end();
      return;
    }
    antwort.writeHead(200, { ...SICHERHEIT, 'Content-Type': TYPEN[extname(ziel).toLowerCase()] });
    antwort.end(readFileSync(ziel));
    return;
  }

  // Wert in die Zwischenablage (für den Passwort-Manager). Der Wert verlässt den Server nie.
  if (anfrage.method === 'POST' && url.pathname === '/api/kopieren') {
    if (!eigeneSeite(anfrage)) return json(antwort, 403, { fehler: 'Nicht erlaubt' });
    try {
      const { name } = JSON.parse(await koerper(anfrage));
      const wert = typeof name === 'string' ? lesen()[name] : undefined;
      if (!wert) return json(antwort, 404, { fehler: 'Nicht eingetragen' });
      return zwischenablage(wert)
        ? json(antwort, 200, { ok: true, zeichen: wert.length })
        : json(antwort, 500, { fehler: 'Zwischenablage nicht erreichbar' });
    } catch {
      return json(antwort, 400, { fehler: 'Ungültige Anfrage' });
    }
  }

  // SSH-Schlüssel des Arbeitsrechners anlegen, mit Passphrase. Legt nie einen vorhandenen Schlüssel neu an.
  if (anfrage.method === 'POST' && url.pathname === '/api/ssh-schluessel') {
    if (!eigeneSeite(anfrage)) return json(antwort, 403, { fehler: 'Nicht erlaubt' });
    try {
      const { passphrase } = JSON.parse(await koerper(anfrage));
      if (existsSync(SSH_DATEI)) return json(antwort, 409, { fehler: 'Es gibt schon einen Schlüssel. Er wird nicht überschrieben.' });
      if (typeof passphrase !== 'string' || passphrase.length < 10) return json(antwort, 400, { fehler: 'Die Passphrase braucht mindestens 10 Zeichen.' });
      mkdirSync(dirname(SSH_DATEI), { recursive: true });
      const r = spawnSync('ssh-keygen', ['-t', 'ed25519', '-f', SSH_DATEI, '-N', passphrase, '-C', `${userInfo().username}@arbeitsrechner`, '-q']);
      if (r.status !== 0) return json(antwort, 500, { fehler: 'ssh-keygen ist fehlgeschlagen. Ist OpenSSH installiert?' });
      const fingerabdruck = spawnSync('ssh-keygen', ['-lf', `${SSH_DATEI}.pub`], { encoding: 'utf8' }).stdout.trim();
      return json(antwort, 200, { ok: true, fingerabdruck });
    } catch {
      return json(antwort, 400, { fehler: 'Ungültige Anfrage' });
    }
  }

  if (anfrage.method === 'POST' && url.pathname === '/api/zugang') {
    if (!eigeneSeite(anfrage)) {
      json(antwort, 403, { fehler: 'Nicht erlaubt' });
      return;
    }
    try {
      const { name, wert } = JSON.parse(await koerper(anfrage));
      if (typeof name !== 'string' || !/^[A-Z][A-Z0-9_]*$/.test(name)) return json(antwort, 400, { fehler: 'Ungültiger Name' });
      const erlaubt = name in BEKANNT || (statusLesen()?.zugaenge ?? []).includes(name) || name.startsWith('MODUL_');
      if (!erlaubt) return json(antwort, 400, { fehler: 'Dieser Zugang wird gerade nicht abgefragt' });
      if (typeof wert !== 'string' || !wert.trim() || wert.length > 4000) return json(antwort, 400, { fehler: 'Bitte einen Wert eingeben' });
      setzen(name, wert.trim());
      // Bewusst kein Protokoll mit Wert. Nur die Länge geht zurück.
      json(antwort, 200, { ok: true, name, zeichen: wert.trim().length });
    } catch {
      json(antwort, 400, { fehler: 'Ungültige Anfrage' });
    }
    return;
  }

  antwort.writeHead(404, SICHERHEIT).end();
});

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} ist belegt. Läuft der Assistent schon? Sonst mit ASSISTENT_PORT einen anderen Port wählen.` : `Fehler: ${e.message}`);
  process.exit(1);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Einrichtungs-Assistent läuft auf http://localhost:${PORT} (nur auf diesem Rechner erreichbar).`);
});
