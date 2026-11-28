// Zugänge (Tokens, Passwörter, Geheimnisse) liegen in einer Datei AUSSERHALB des Repos:
//   Windows: C:\Users\<name>\.config\digitalmacher-os\zugaenge.env
//   Mac:     /Users/<name>/.config/digitalmacher-os/zugaenge.env
//
// Skripte lesen sie selbst und geben nie einen Wert aus. Claude darf die Datei nicht lesen
// (Lese-Verbot in .claude/settings.json und Hook .claude/hooks/zugaenge-schuetzen.mjs).
// Eingetragen werden Werte im Assistenten (verdeckte Felder, --zugang <NAME>), nur ersatzweise
// im eigenen Terminal: npm run zugang -- setzen <NAME>

import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

export const ZUGAENGE_DATEI = process.env.DMOS_ZUGAENGE ?? join(homedir(), '.config', 'digitalmacher-os', 'zugaenge.env');

/** Bekannte Zugänge mit Erklärung. Andere Namen sind erlaubt (z. B. MODUL_<ID>_…). */
export const BEKANNT = {
  HETZNER_TOKEN: 'Hetzner Console → Projekt → Security → API Tokens, Rechte „Read & Write“',
  COOLIFY_URL: 'Adresse von Coolify, z. B. https://coolify.firma.de (kein Geheimnis, liegt aber hier mit)',
  COOLIFY_TOKEN: 'Coolify → Keys & Tokens → API Tokens (Rechte read:sensitive, write, deploy; Laufzeit 7 Tage)',
  COOLIFY_ADMIN_PASSWORT: 'Passwort des ersten Admins in Coolify (erzeugt von npm run geheimnisse)',
  ADMIN_SUDO_PASSWORT: 'sudo-Passwort des Admin-Users auf dem Server (erzeugt von npm run geheimnisse)',
  SITZUNG_GEHEIMNIS: 'Geheimnis für Sitzungen der Plattform (erzeugt von npm run geheimnisse)',
  SMTP_HOST: 'Server für den Mailversand',
  SMTP_PORT: 'Port für den Mailversand (587 oder 465)',
  SMTP_BENUTZER: 'Benutzername für den Mailversand',
  SMTP_PASSWORT: 'Passwort für den Mailversand',
  SMTP_ABSENDER: 'Absenderadresse, z. B. plattform@firma.de',
  STORAGE_BOX_PASSWORT: 'Passwort des Backup-Speichers (erzeugt beim Anlegen)',
  BACKUP_PASSPHRASE: 'Passphrase, mit der das Backup verschlüsselt ist. Ohne sie ist das Backup wertlos (erzeugt von npm run geheimnisse)',
};

export function lesen() {
  if (!existsSync(ZUGAENGE_DATEI)) return {};
  const werte = {};
  for (const zeile of readFileSync(ZUGAENGE_DATEI, 'utf8').split(/\r?\n/)) {
    const t = zeile.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    let wert = t.slice(i + 1);
    if (wert.startsWith('"') && wert.endsWith('"')) wert = wert.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    werte[t.slice(0, i)] = wert;
  }
  return werte;
}

export function setzen(name, wert) {
  if (!/^[A-Z][A-Z0-9_]*$/.test(name)) throw new Error(`Ungültiger Name: ${name} (Großbuchstaben, Ziffern, _).`);
  const werte = lesen();
  werte[name] = wert;
  schreiben(werte);
}

export function entfernen(name) {
  const werte = lesen();
  delete werte[name];
  schreiben(werte);
}

function schreiben(werte) {
  mkdirSync(dirname(ZUGAENGE_DATEI), { recursive: true });
  const text = [
    '# Zugänge für Digitalmacher-OS. Nicht ins Git, nicht in Mails, nicht in den Chat.',
    '# Ändern mit: npm run zugang -- setzen <NAME>   (im eigenen Terminal)',
    '',
    ...Object.entries(werte).map(([k, v]) => `${k}="${String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`),
    '',
  ].join('\n');
  writeFileSync(ZUGAENGE_DATEI, text, { mode: 0o600 });
  try {
    chmodSync(ZUGAENGE_DATEI, 0o600);
  } catch {
    // unter Windows ohne Wirkung
  }
}

/** Liest einen Zugang oder bricht mit einer Erklärung ab (ohne den Wert zu zeigen). */
export function brauche(name) {
  const wert = lesen()[name];
  if (!wert) {
    console.error(`Fehler: Zugang ${name} fehlt.`);
    if (BEKANNT[name]) console.error(`  Woher: ${BEKANNT[name]}`);
    console.error(`  Eintragen im Assistenten (Claude blendet das Feld ein: npm run assistent:zeige -- --art du --titel "${name} eintragen" --zugang ${name}).`);
    console.error(`  Nur wenn der Assistent nicht läuft: im eigenen Terminal (nicht im Chat) npm run zugang -- setzen ${name}`);
    process.exit(2);
  }
  return wert;
}

/** Zufälliges Passwort, das auch strenge Regeln erfüllt (Groß, klein, Ziffer, Sonderzeichen). */
export async function passwortErzeugen(laenge = 28) {
  const { randomInt } = await import('node:crypto');
  const gruppen = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '!#%+-=?@_'];
  const alle = gruppen.join('');
  const zeichen = gruppen.map((g) => g[randomInt(g.length)]);
  while (zeichen.length < laenge) zeichen.push(alle[randomInt(alle.length)]);
  for (let i = zeichen.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [zeichen[i], zeichen[j]] = [zeichen[j], zeichen[i]];
  }
  return zeichen.join('');
}
