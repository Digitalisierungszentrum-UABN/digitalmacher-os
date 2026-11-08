// Erzeugt die Geheimnisse der Plattform und legt sie in der Datei der Zugänge ab
// (außerhalb des Repos). Zeigt keinen Wert an, darf also auch von Claude ausgeführt werden.
//
//   npm run geheimnisse
//
// Vorhandene Werte bleiben erhalten. Neu erzeugen: npm run geheimnisse -- neu <NAME>
// (SITZUNG_GEHEIMNIS neu meldet alle ab.)

import { randomBytes } from 'node:crypto';
import { lesen, passwortErzeugen, setzen, ZUGAENGE_DATEI } from './lib/zugaenge.mjs';

const ERZEUGEN = {
  SITZUNG_GEHEIMNIS: async () => randomBytes(48).toString('base64url'),
  COOLIFY_ADMIN_PASSWORT: () => passwortErzeugen(28),
  ADMIN_SUDO_PASSWORT: () => passwortErzeugen(24),
  BACKUP_PASSPHRASE: () => passwortErzeugen(32),
};

const [befehl, nameNeu] = process.argv.slice(2);
const vorhanden = lesen();

for (const [name, erzeugen] of Object.entries(ERZEUGEN)) {
  const neu = befehl === 'neu' && nameNeu === name;
  if (vorhanden[name] && !neu) {
    console.log(`${name}: schon vorhanden, unverändert.`);
    continue;
  }
  setzen(name, await erzeugen());
  console.log(`${name}: ${neu ? 'neu erzeugt' : 'erzeugt'} und gespeichert.`);
}

console.log(`\nAbgelegt in ${ZUGAENGE_DATEI}`);
console.log('Bitte zusätzlich in den Passwort-Manager übernehmen. Im Terminal (der Wert wird nicht angezeigt,');
console.log('sondern in die Zwischenablage gelegt):');
console.log('  npm run zugang -- kopieren COOLIFY_ADMIN_PASSWORT');
console.log('  npm run zugang -- kopieren ADMIN_SUDO_PASSWORT');
