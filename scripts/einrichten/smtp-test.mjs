// Prüft die Zugangsdaten für den Mailversand aus den Zugängen (SMTP_*), ohne sie anzuzeigen.
//
//   npm run einrichten:smtp                       prüft Verbindung und Anmeldung, sendet nichts
//   npm run einrichten:smtp -- --an vorname@firma.de   sendet zusätzlich eine Testmail
//
// Ohne funktionierenden Mailversand gibt es keinen Login auf der Plattform. Deshalb vor dem Ausrollen prüfen.

import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brauche, lesen } from '../lib/zugaenge.mjs';
import { abbrechen, argumente } from './lib/werkzeug.mjs';

// nodemailer liegt bei der API (kern/api)
const require = createRequire(join(fileURLToPath(new URL('.', import.meta.url)), '../../kern/api/package.json'));
const nodemailer = require('nodemailer');

const a = argumente(process.argv.slice(2));
const z = lesen();
const host = brauche('SMTP_HOST');
const port = Number(brauche('SMTP_PORT'));
const absender = brauche('SMTP_ABSENDER');

// Hetzner Cloud sperrt ausgehend die Ports 25 und 465 (docs.hetzner.com, Cloud-FAQ). Der Test hier
// läuft auf dem Arbeitsrechner und würde mit 465 trotzdem klappen; auf dem Server ginge dann nichts raus.
if (port !== 587) {
  console.log(`! Achtung: Port ${port}. Server bei Hetzner Cloud dürfen Mails nur über Port 587 schicken (25 und 465 sind gesperrt).`);
  console.log('  Trag SMTP_PORT=587 ein, wenn dein Anbieter 587 anbietet (fast alle tun das). Siehe docs/anleitungen/smtp.md.');
  if (!a['port-ok']) abbrechen('Test abgebrochen. Mit --port-ok nur dann fortfahren, wenn der Server nicht bei Hetzner Cloud steht.');
}

const transport = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  requireTLS: port !== 465,
  auth: z.SMTP_BENUTZER ? { user: z.SMTP_BENUTZER, pass: z.SMTP_PASSWORT } : undefined,
  connectionTimeout: 15_000,
});

try {
  await transport.verify();
  console.log(`✓ Verbindung zu ${host}:${port} und Anmeldung erfolgreich.`);
} catch (e) {
  const text = String(e.message).split(z.SMTP_PASSWORT || '\0').join('[GESCHWÄRZT]');
  const hinweis =
    e.code === 'EAUTH'
      ? 'Benutzername oder Passwort stimmen nicht. Manche Anbieter verlangen ein eigenes App-Passwort.'
      : e.code === 'ETIMEDOUT' || e.code === 'ECONNECTION'
        ? 'Server nicht erreichbar. Adresse und Port prüfen (587 mit STARTTLS oder 465 verschlüsselt).'
        : 'Siehe Meldung.';
  abbrechen(`Mailversand nicht möglich (${e.code ?? 'unbekannt'}): ${text}\n  ${hinweis}`);
}

if (a.an && a.an !== true) {
  await transport.sendMail({
    from: absender,
    to: a.an,
    subject: 'Testmail der Plattform',
    text: 'Diese Mail bestätigt, dass der Mailversand für die Plattform funktioniert. Bitte auch im Spam-Ordner nachsehen, falls sie dort gelandet ist.',
  });
  console.log(`✓ Testmail an ${a.an} gesendet. Bitte nachsehen, ob sie ankommt (auch im Spam-Ordner).`);
}
