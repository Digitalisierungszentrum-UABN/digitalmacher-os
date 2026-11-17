// Schickt eine freundliche Testmeldung an das ntfy-Thema der Person, direkt vom Arbeitsrechner.
// So sieht sie sofort, dass die App auf dem Handy richtig eingerichtet ist, noch bevor es einen Server gibt.
//
//   npm run einrichten:meldung -- --an https://ntfy.sh/plattform-musterfirma-7k3q9
//   npm run einrichten:meldung -- --neu --name <firma>   schlägt ein Thema mit zufälligem Teil vor
//
// Die Adresse ist kein Zugang im engeren Sinn, sollte aber schwer zu erraten sein: Wer sie kennt, liest mit.
// Veröffentlicht wird als JSON an die Basisadresse (docs.ntfy.sh/publish, „Publish as JSON“),
// damit Titel und Text mit Umlauten sicher ankommen.

import { randomBytes } from 'node:crypto';
import { abbrechen, argumente } from './lib/werkzeug.mjs';

const a = argumente(process.argv.slice(2));

// --neu [--name firma]: schlägt ein Thema mit zufälligem Teil vor. Ein selbst ausgedachtes Thema
// wie „firma-plattform“ ist leicht zu erraten (Testlauf 17.11.2026); wer es kennt, liest mit.
if (a.neu) {
  const name = typeof a.name === 'string' ? a.name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20) : '';
  const zufall = randomBytes(8).toString('base64url').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10);
  console.log(`https://ntfy.sh/plattform-${name ? `${name}-` : ''}${zufall}`);
  process.exit(0);
}

if (typeof a.an !== 'string') abbrechen('Aufruf: npm run einrichten:meldung -- --an https://ntfy.sh/<thema>');

let ziel;
try {
  ziel = new URL(a.an);
} catch {
  abbrechen(`„${a.an}“ ist keine Adresse. Beispiel: https://ntfy.sh/plattform-musterfirma-7k3q9`);
}
const thema = ziel.pathname.replace(/^\/+|\/+$/g, '');
if (!thema || thema.includes('/')) abbrechen('In der Adresse fehlt das Thema. Beispiel: https://ntfy.sh/plattform-musterfirma-7k3q9');
if (thema.length < 12) console.log('! Der Name des Themas ist kurz. Wer ihn errät, liest mit. Besser länger und mit Zufallsteil.');

const antwort = await fetch(`${ziel.origin}/`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    topic: thema,
    title: 'Hallo von deiner Plattform 👋',
    message:
      'Ab jetzt bist du auf dem Laufenden, was mit deinem Server los ist. ' +
      'Klappt ein Backup nicht oder gibt es eine Sicherheitslücke, meldet er sich hier. ' +
      'Meistens bleibt es also schön ruhig.',
    tags: ['tada'],
  }),
  signal: AbortSignal.timeout(15_000),
}).catch((e) => abbrechen(`ntfy nicht erreichbar (${e.message}). Internetverbindung prüfen.`));

if (!antwort.ok) abbrechen(`ntfy hat die Meldung abgelehnt (HTTP ${antwort.status}).`);
console.log(`✓ Testmeldung an „${thema}“ verschickt. Sie sollte in wenigen Sekunden auf dem Handy ankommen.`);
console.log('  Kommt nichts: In der App genau dieses Thema abonniert? Benachrichtigungen für ntfy erlaubt?');
