// Installiert Coolify auf dem Server und legt dabei sofort den ersten Admin an.
// So gibt es kein Zeitfenster, in dem sich jemand anderes als Admin registrieren könnte.
//
//   npm run einrichten:coolify-installieren -- --server <ip-oder-name> --admin vorname@firma.de [--benutzer admin]
//
// Läuft nach „server-absichern -- absichern“. Der Server ist dann im Coolify-Modus des
// server-starter: Docker ist schon installiert (das Install-Skript von Coolify lässt es stehen),
// root ist von außen gesperrt. Deshalb meldet sich dieses Skript als Admin-User an und nutzt sudo.
//
// Liest COOLIFY_ADMIN_PASSWORT und ADMIN_SUDO_PASSWORT aus den Zugängen (npm run geheimnisse)
// und gibt sie über die SSH-Verbindung weiter, ohne sie anzuzeigen und ohne sie in eine
// Befehlszeile zu schreiben.
//
// Quelle: coolify.io/docs/get-started/installation, scripts/install.sh (ROOT_USER_EMAIL,
// ROOT_USER_PASSWORD). Vorsicht: Erfüllt das Passwort die Regeln von Coolify nicht, wird STILL
// kein Admin angelegt und die Registrierung bleibt offen. Deshalb danach immer prüfen.

import { spawnSync } from 'node:child_process';
import { brauche } from '../lib/zugaenge.mjs';
import { abbrechen, argumente, pflicht } from './lib/werkzeug.mjs';

const a = argumente(process.argv.slice(2));
const server = pflicht(a, 'server', '1.2.3.4');
const admin = pflicht(a, 'admin', 'vorname@firma.de');
const benutzer = a.benutzer ?? 'admin';
const alsRoot = benutzer === 'root';
const passwort = brauche('COOLIFY_ADMIN_PASSWORT');
const sudoPasswort = alsRoot ? '' : brauche('ADMIN_SUDO_PASSWORT');

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(admin)) abbrechen('Die Mailadresse für den Admin ist ungültig.');

const SSH_OPTIONEN = ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', '-o', 'StrictHostKeyChecking=accept-new'];
const ziel = `${benutzer}@${server}`;
const sudoZeile = alsRoot ? '' : `${sudoPasswort}\n`;
const DATEI = '/root/.dmos-coolify-passwort';

// 1. Passwort des ersten Admins kurz als Datei (600) bei root ablegen, über stdin.
const ablegen = spawnSync('ssh', [...SSH_OPTIONEN, ziel, alsRoot ? `umask 077 && cat > ${DATEI}` : `sudo -S -p '' sh -c 'umask 077 && cat > ${DATEI}'`], {
  input: `${sudoZeile}${passwort}\n`,
});
if (ablegen.status !== 0) {
  abbrechen(`Anmeldung als ${ziel} oder sudo klappt nicht. Ist der Server abgesichert (server-absichern -- absichern)? Meldung: ${ablegen.stderr.toString().slice(0, 300)}`);
}

// 2. Installieren. Das Skript geht über stdin an bash, die Datei wird sofort wieder gelöscht.
const skript = [
  'set -e -o pipefail',
  `trap 'rm -f ${DATEI}' EXIT`,
  `ROOT_USER_PASSWORD="$(cat ${DATEI})"`,
  `rm -f ${DATEI}`,
  'export ROOT_USER_PASSWORD',
  `export ROOT_USER_EMAIL='${admin.replace(/'/g, '')}'`,
  "export ROOT_USERNAME='Admin'",
  'curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash',
].join('\n');

console.log(`Installiere Coolify auf ${server}. Das dauert einige Minuten …`);
const r = spawnSync('ssh', [...SSH_OPTIONEN, ziel, alsRoot ? 'bash -s' : `sudo -S -p '' bash -s`], {
  input: `${sudoZeile}${skript}\n`,
  stdio: ['pipe', 'inherit', 'inherit'],
});
if (r.status !== 0) abbrechen('Die Installation ist nicht durchgelaufen. Ausgabe oben lesen.');

console.log('\nCoolify ist installiert.');
console.log(`Als Nächstes: npm run einrichten:server-absichern -- coolify-anbinden --server ${server}`);
console.log(`Dann im Browser http://${server}:8000 öffnen und mit ${admin} und dem Passwort aus den Zugängen anmelden.`);
console.log('Die Adresse ist nur von diesem Arbeitsrechner aus erreichbar. Kommt keine Seite (z. B. nach einem');
console.log(`Wechsel des Netzes): npm run einrichten:server-absichern -- dashboard-oeffnen --server ${server}`);
console.log('Klappt die Anmeldung nicht, sondern erscheint eine Registrierung: SOFORT selbst registrieren');
console.log('(das erste Konto wird Admin) und Bescheid geben. Dann hat das Passwort die Regeln nicht erfüllt.');
