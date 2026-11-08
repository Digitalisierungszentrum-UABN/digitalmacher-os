// Liest die Umgebungsvariablen einmal beim Start. Erklärung jeder Variable: .env.example

function pflicht(name: string): string {
  const wert = process.env[name]?.trim();
  if (!wert) {
    throw new Error(
      `Umgebungsvariable ${name} fehlt. Trage sie in Coolify bei der API ein (Erklärung in .env.example).`,
    );
  }
  return wert;
}

function optional(name: string, standard = ''): string {
  return process.env[name]?.trim() || standard;
}

/** Start ohne Datenbank und ohne Geheimnisse, nur um die Verdrahtung zu prüfen (npm run pruefen). */
export const PRUEFSTART = process.env.PRUEFSTART === '1';

function lade() {
  if (PRUEFSTART) {
    return {
      port: 0,
      plattformAdresse: 'https://plattform.example.invalid',
      sitzungGeheimnis: 'pruefstart-'.padEnd(48, 'x'),
      ersterAdminEmail: 'admin@example.invalid',
      dateienPfad: './.pruefstart-dateien',
      smtp: { host: '', port: 587, benutzer: '', passwort: '', absender: '' },
    };
  }
  const sitzungGeheimnis = pflicht('SITZUNG_GEHEIMNIS');
  if (sitzungGeheimnis.length < 32) {
    throw new Error('SITZUNG_GEHEIMNIS ist zu kurz (mindestens 32 Zeichen). Erzeuge es mit „npm run geheimnisse“.');
  }
  return {
    port: Number(optional('PORT', '3001')),
    plattformAdresse: pflicht('PLATTFORM_ADRESSE').replace(/\/+$/, ''),
    sitzungGeheimnis,
    ersterAdminEmail: pflicht('ERSTER_ADMIN_EMAIL').toLowerCase(),
    dateienPfad: optional('DATEIEN_PFAD', '/data/dateien'),
    smtp: {
      host: optional('SMTP_HOST'),
      port: Number(optional('SMTP_PORT', '587')),
      benutzer: optional('SMTP_BENUTZER'),
      passwort: optional('SMTP_PASSWORT'),
      absender: optional('SMTP_ABSENDER'),
    },
  };
}

export type Konfiguration = ReturnType<typeof lade>;

let konfiguration: Konfiguration | undefined;

export function konfig(): Konfiguration {
  konfiguration ??= lade();
  return konfiguration;
}
