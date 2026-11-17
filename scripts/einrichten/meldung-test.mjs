// Schickt eine freundliche Testmeldung an das ntfy-Thema der Person, direkt vom Arbeitsrechner.
// So sieht sie sofort, dass die App auf dem Handy richtig eingerichtet ist, noch bevor es einen Server gibt.
//
//   npm run einrichten:meldung -- --an https://ntfy.sh/plattform-musterfirma-7k3q9
//
// Die Adresse ist kein Zugang im engeren Sinn, sollte aber schwer zu erraten sein: Wer sie kennt, liest mit.
// Veröffentlicht wird als JSON an die Basisadresse (docs.ntfy.sh/publish, „Publish as JSON“),
// damit Titel und Text mit Umlauten sicher ankommen.

import { abbrechen, argumente } from './lib/werkzeug.mjs';

const a = argumente(process.argv.slice(2));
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
