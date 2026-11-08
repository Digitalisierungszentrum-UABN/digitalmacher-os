// Erzeugt die Geheimnisse für die Plattform. Führe es selbst in deinem Terminal aus
// (in Claude Code mit „!“ davor), damit die Werte nicht im Chat landen:
//
//   ! npm run geheimnisse
//
// Trage die Werte in Coolify bei der API unter „Environment Variables“ ein und lege sie
// zusätzlich im Passwort-Manager des Unternehmens ab. Nie ins Git, nie in eine Mail.

import { randomBytes } from 'node:crypto';

const sitzung = randomBytes(48).toString('base64url');

console.log(`
Geheimnisse für Digitalmacher-OS
================================

SITZUNG_GEHEIMNIS=${sitzung}

So geht es weiter:
  1. In Coolify die API öffnen → Environment Variables → Wert eintragen.
  2. Den Wert im Passwort-Manager des Unternehmens ablegen.
  3. Dieses Terminalfenster leeren (cls bzw. clear).

Ändert sich SITZUNG_GEHEIMNIS später, sind alle abgemeldet. Das ist auch der Weg,
alle Sitzungen auf einmal zu beenden.
`);
