// Liest den Stand der Einrichtung aus docs/plattform.md: Etappen mit Ampel, offene Pflichtpunkte,
// Sicherheitshinweise. Gleiche Zuordnung wie /wo-stehe-ich und das Panel /fortschritt.

import { abschnitt, tabelle } from './markdown.mjs';

const PUNKTNAMEN = {
  P1: 'Haftungsausschluss bestätigt',
  P2: 'Repo ist privat',
  P3: 'Arbeitsrechner vollständig',
  K1: 'Konten laufen auf das Unternehmen',
  K2: 'Zugänge im Passwort-Manager',
  K4: 'Server im Haus nur per VPN',
  S1: 'Anmeldung nur per SSH-Schlüssel',
  S2: 'Kein Login als root mit Passwort',
  S3: 'Firewall aktiv',
  S4: 'Sperre nach Fehl-Logins',
  S5: 'Automatische Sicherheitsupdates',
  L1: 'Nur per HTTPS erreichbar',
  L2: 'Healthcheck grün',
  L3: 'Coolify nur per HTTPS',
  L4: 'Erster Admin kann sich anmelden',
  L5: 'Backup läuft, Ziel außer Haus',
  L6: 'Restore-Test gemacht',
  L7: 'Meldung bei fehlgeschlagenem Backup',
  L9: 'Zugang geregelt',
  L10: 'API ohne öffentliche Domain',
  U2: 'Ansprache festgelegt',
  U3: 'Impressum und Datenschutz verlinkt',
};

export const ETAPPEN = [
  { id: 'A', titel: 'Vorbereiten und Vision', punkte: ['P2', 'P3'] },
  { id: 'B', titel: 'Konten und Zugänge', punkte: ['P1', 'K1', 'K2', 'K4'] },
  { id: 'C', titel: 'Server', punkte: ['S1', 'S2', 'S3', 'S4', 'S5'] },
  { id: 'D', titel: 'Coolify', punkte: ['L3'] },
  // Backup gleich nach Coolify, Rahmen und Gestaltung vor dem Ausrollen (17.11.2026). Die Plattform
  // übernimmt beim ersten Start die Startwerte aus gestaltung/ und läuft ab der ersten Minute mit Backup.
  { id: 'E', titel: 'Backup', punkte: ['L5', 'L6', 'L7'] },
  { id: 'F', titel: 'Rahmen und Gestaltung', punkte: ['U2', 'U3'] },
  { id: 'G', titel: 'Plattform', punkte: ['L1', 'L2', 'L4', 'L9', 'L10'] },
  { id: 'H', titel: 'Erstes Modul', punkte: [] },
];

const erledigt = (stand) => /grün|gruen|erledigt|nicht nötig|nicht noetig/i.test(stand ?? '');

export function standLesen(text) {
  if (!text || !text.includes('# Unsere Plattform')) return null;
  const punkte = new Map(tabelle(abschnitt(text, 'Pflichtpunkte')).map((p) => [p['Nr.'], p]));
  const module = tabelle(abschnitt(text, 'Module')).filter((m) => m.Modul);
  const etappen = ETAPPEN.map((e) => {
    if (e.id === 'H') return { ...e, ampel: module.length ? 'erledigt' : 'offen', offen: [] };
    const offen = e.punkte.filter((nr) => !erledigt(punkte.get(nr)?.Stand));
    const angefangen = e.punkte.some((nr) => punkte.has(nr));
    return {
      ...e,
      ampel: offen.length === 0 ? 'erledigt' : angefangen ? 'teilweise' : 'offen',
      offen: offen.map((nr) => `${nr} ${punkte.get(nr)?.Punkt || PUNKTNAMEN[nr] || ''}`.trim()),
    };
  });
  return {
    ausgefuellt: !text.includes('**Noch nicht ausgefüllt.**'),
    etappen,
    sicherheitshinweise: tabelle(abschnitt(text, 'Sicherheitshinweise'))
      .filter((h) => h.Hinweis && !/erledigt/i.test(h.Stand ?? ''))
      .map((h) => h.Hinweis),
  };
}
