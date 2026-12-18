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
  K5: 'Vertrag zur Auftragsverarbeitung mit dem Server-Anbieter',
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
  { id: 'A', titel: 'Vorbereiten und Vision', worum: 'Werkzeuge auf dem Arbeitsrechner, eigenes privates Repo, Name und Zweck der Plattform.', punkte: ['P2', 'P3'], empfohlen: [] },
  { id: 'B', titel: 'Konten und Zugänge', worum: 'Haftungsausschluss, Konten auf das Unternehmen, Zugänge im Assistenten eintragen und im Passwort-Manager sichern.', punkte: ['P1', 'K1', 'K2', 'K4', 'K5'], empfohlen: ['K3'] },
  { id: 'C', titel: 'Server', worum: 'Server bei Hetzner anlegen und mit dem server-starter absichern.', punkte: ['S1', 'S2', 'S3', 'S4', 'S5'], empfohlen: ['S6'] },
  { id: 'D', titel: 'Coolify', worum: 'Werkzeug zum Ausrollen installieren, unter eigener Domain per HTTPS.', punkte: ['L3'], empfohlen: [] },
  // Backup gleich nach Coolify, Rahmen und Gestaltung vor dem Ausrollen (17.11.2026). Die Plattform
  // übernimmt beim ersten Start die Startwerte aus gestaltung/ und läuft ab der ersten Minute mit Backup.
  { id: 'E', titel: 'Backup', worum: 'Tägliche Sicherung auf eine Storage Box, Restore-Test, Meldung, wenn etwas schiefgeht.', punkte: ['L5', 'L6', 'L7'], empfohlen: [] },
  { id: 'F', titel: 'Rahmen und Gestaltung', worum: 'Wer ihr seid, wie ihr sprecht, wie die Plattform aussieht. Startwerte für Name, Farben und Logo.', punkte: ['U2', 'U3'], empfohlen: ['U1', 'U4'] },
  { id: 'G', titel: 'Plattform', worum: 'Plattform per Coolify ausrollen, erste Anmeldung, Zugang festlegen.', punkte: ['L1', 'L2', 'L4', 'L9', 'L10'], empfohlen: ['L8', 'L11'] },
  { id: 'H', titel: 'Erstes Modul', worum: 'Das erste eigene Werkzeug, gebaut mit /neues-modul. Erledigt, sobald es in docs/plattform.md unter „Module“ steht.', punkte: [], empfohlen: [] },
];

const erledigt = (stand) => /grün|gruen|erledigt|nicht nötig|nicht noetig/i.test(stand ?? '');

/**
 * Bedeutung, Farbe und Prüfung jedes Pflichtpunkts aus docs/pflichtpunkte.md
 * (alle Tabellenzeilen der Form „| P1 | Punkt | rot | Wie prüfen |“).
 */
export function pflichtpunkteLesen(text) {
  const punkte = new Map();
  for (const zeile of (text ?? '').split(/\r?\n/)) {
    const t = zeile.match(/^\|\s*([A-Z]\d+)\s*\|(.*)\|\s*$/);
    if (!t) continue;
    const [punkt = '', farbe = '', wiePruefen = ''] = t[2].split('|').map((c) => c.trim().replace(/`/g, '').replace(/\*\*/g, ''));
    punkte.set(t[1], { punkt, farbe: farbe.toLowerCase(), wiePruefen });
  }
  return punkte;
}

/**
 * Stand der Einrichtung aus docs/plattform.md. Mit dem Text von docs/pflichtpunkte.md gibt es je Etappe
 * zusätzlich die Checkliste: jeder Punkt mit Bedeutung, Pflicht oder Empfehlung, Stand, Datum, Bemerkung,
 * wie geprüft wird, und ob er bewusst übersprungen wurde.
 */
export function standLesen(text, pflichtText = null) {
  if (!text || !text.includes('# Unsere Plattform')) return null;
  const punkte = new Map(tabelle(abschnitt(text, 'Pflichtpunkte')).map((p) => [p['Nr.'], p]));
  const uebersprungen = new Map(
    tabelle(abschnitt(text, 'Bewusst übersprungen'))
      .map((u) => [u.Punkt?.match(/^[A-Z]\d+/)?.[0], u])
      .filter(([nr]) => nr),
  );
  const definitionen = pflichtpunkteLesen(pflichtText);
  const module = tabelle(abschnitt(text, 'Module')).filter((m) => m.Modul);

  const eintrag = (nr, pflicht) => {
    const p = punkte.get(nr);
    const d = definitionen.get(nr);
    const u = uebersprungen.get(nr);
    const zustand = erledigt(p?.Stand) ? 'erledigt' : u || /übersprungen|uebersprungen/i.test(p?.Stand ?? '') ? 'uebersprungen' : 'offen';
    return {
      nr,
      punkt: d?.punkt || p?.Punkt || PUNKTNAMEN[nr] || nr,
      pflicht: d ? d.farbe === 'rot' : pflicht,
      zustand,
      stand: p?.Stand || '',
      datum: p?.Datum || u?.Datum || '',
      bemerkung: p?.Bemerkung || '',
      wiePruefen: d?.wiePruefen || '',
      uebersprungen: u ? { datum: u.Datum || '', von: u['Risiko bestätigt von'] || '', begruendung: u['Begründung'] || '' } : null,
    };
  };

  const etappen = ETAPPEN.map((e) => {
    const liste = [...e.punkte.map((nr) => eintrag(nr, true)), ...e.empfohlen.map((nr) => eintrag(nr, false))];
    if (e.id === 'H') return { ...e, ampel: module.length ? 'erledigt' : 'offen', offen: [], liste, module: module.map((m) => m.Modul) };
    const offen = e.punkte.filter((nr) => !erledigt(punkte.get(nr)?.Stand));
    const angefangen = e.punkte.some((nr) => punkte.has(nr));
    return {
      ...e,
      ampel: offen.length === 0 ? 'erledigt' : angefangen ? 'teilweise' : 'offen',
      offen: offen.map((nr) => `${nr} ${punkte.get(nr)?.Punkt || PUNKTNAMEN[nr] || ''}`.trim()),
      liste,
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
