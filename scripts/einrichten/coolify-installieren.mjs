// Installiert Coolify auf dem Server und legt dabei sofort den ersten Admin an.
// So gibt es kein Zeitfenster, in dem sich jemand anderes als Admin registrieren könnte.
//
//   npm run einrichten:coolify-installieren -- --server <ip-oder-name> --admin vorname@firma.de [--benutzer root]
//
// Liest COOLIFY_ADMIN_PASSWORT aus den Zugängen (erzeugt mit npm run geheimnisse) und gibt es
// über die SSH-Verbindung weiter, ohne es anzuzeigen. Das Install-Skript von Coolify läuft als root.
//
// Quelle: coolify.io/docs/get-started/installation, scripts/install.sh (ROOT_USER_EMAIL,
// ROOT_USER_PASSWORD). Vorsicht: Erfüllt das Passwort die Regeln von Coolify nicht, wird STILL
// kein Admin angelegt und die Registrierung bleibt offen. Deshalb danach immer prüfen.
//
// Offen (siehe docs/plattform.md): Zusammenspiel mit dem server-starter. Coolify braucht einen
// root-Login per Schlüssel (PermitRootLogin prohibit-password) und seinen Schlüssel in
// /root/.ssh/authorized_keys.

import { spawnSync } from 'node:child_process';
import { brauche } from '../lib/zugaenge.mjs';
import { abbrechen, argumente, pflicht } from './lib/werkzeug.mjs';

const a = argumente(process.argv.slice(2));
const server = pflicht(a, 'server', '1.2.3.4');
const admin = pflicht(a, 'admin', 'vorname@firma.de');
const benutzer = a.benutzer ?? 'root';
const passwort = brauche('COOLIFY_ADMIN_PASSWORT');

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(admin)) abbrechen('Die Mailadresse für den Admin ist ungültig.');

// Das Passwort wird per stdin übergeben, nicht als Argument, damit es in keiner Befehlszeile steht.
const ferneBefehle = [
  'set -e',
  'IFS= read -r ROOT_USER_PASSWORD',
  'export ROOT_USER_PASSWORD',
  `export ROOT_USER_EMAIL='${admin.replace(/'/g, '')}'`,
  "export ROOT_USERNAME='Admin'",
  `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | ${benutzer === 'root' ? '' : 'sudo -E '}bash`,
].join('; ');

console.log(`Installiere Coolify auf ${server}. Das dauert einige Minuten …`);
const r = spawnSync('ssh', ['-o', 'StrictHostKeyChecking=accept-new', `${benutzer}@${server}`, `bash -c "${ferneBefehle}"`], {
  input: `${passwort}\n`,
  stdio: ['pipe', 'inherit', 'inherit'],
});
if (r.status !== 0) abbrechen('Die Installation ist nicht durchgelaufen. Ausgabe oben lesen.');

console.log('\nCoolify ist installiert.');
console.log(`Jetzt im Browser http://${server}:8000 öffnen und mit ${admin} und dem Passwort aus den Zugängen anmelden.`);
console.log('Klappt die Anmeldung nicht, sondern erscheint eine Registrierung: SOFORT selbst registrieren');
console.log('(das erste Konto wird Admin) und Bescheid geben. Dann hat das Passwort die Regeln nicht erfüllt.');
