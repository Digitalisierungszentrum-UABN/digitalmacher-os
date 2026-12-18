// Liest den Stand aus docs/plattform.md. Reine Funktion ohne Zugriff auf Dateien, damit sie testbar ist.
// Die Zuordnung der Pflichtpunkte zu den Schritten entspricht dem Skill /wo-stehe-ich.

export type Ampel = 'erledigt' | 'offen' | 'gelb';

export interface Schritt {
  nr: string;
  titel: string;
  ampel: Ampel;
  /** offene Pflichtpunkte dieses Schritts, z. B. „S4 Sperre nach Fehl-Logins“ */
  offen: string[];
  skill: string;
}

export interface Stand {
  ausgefuellt: boolean;
  schritte: Schritt[];
  /** erster Schritt, der noch nicht erledigt ist */
  aktuell: Schritt | null;
  sicherheitshinweise: string[];
  offenePunkte: string[];
}

const SCHRITTE: { nr: string; titel: string; punkte: string[]; skill: string }[] = [
  { nr: '0', titel: 'Vorbereiten', punkte: ['P2', 'P3'], skill: '/plattform-einrichten' },
  { nr: '1', titel: 'Planen und Konten', punkte: ['P1', 'K1', 'K2', 'K4', 'K5'], skill: '/plattform-einrichten' },
  { nr: '2', titel: 'Server absichern', punkte: ['S1', 'S2', 'S3', 'S4', 'S5'], skill: '/plattform-einrichten' },
  { nr: '3', titel: 'Plattform aufbauen', punkte: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L9', 'L10'], skill: '/plattform-einrichten' },
  { nr: '4', titel: 'Profil', punkte: ['U2', 'U3'], skill: '/profil' },
];

/** Kurznamen der Pflichtpunkte aus docs/pflichtpunkte.md, falls ein Punkt in docs/plattform.md noch fehlt. */
const PUNKTNAMEN: Record<string, string> = {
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

function abschnitt(text: string, ueberschrift: string): string[] {
  const zeilen = text.split(/\r?\n/);
  const start = zeilen.findIndex((z) => /^#{2,3}\s/.test(z) && z.replace(/^#+\s*/, '').trim() === ueberschrift);
  if (start < 0) return [];
  const ende = zeilen.findIndex((z, i) => i > start && /^#{2,3}\s/.test(z));
  return zeilen.slice(start + 1, ende < 0 ? undefined : ende);
}

function tabelle(zeilen: string[]): Record<string, string>[] {
  const tz = zeilen.filter((z) => z.trim().startsWith('|'));
  if (tz.length < 2) return [];
  const zellen = (z: string) =>
    z
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((c) => c.trim().replace(/`/g, ''));
  const kopf = zellen(tz[0] ?? '');
  return tz
    .slice(2)
    .map(zellen)
    .filter((r) => r.some((c) => c !== ''))
    .map((r) => Object.fromEntries(kopf.map((k, i) => [k, r[i] ?? ''])));
}

function erledigt(stand: string): boolean {
  return /grün|gruen|erledigt|nicht nötig|nicht noetig/i.test(stand);
}

export function standLesen(text: string | null): Stand {
  if (text === null || !text.includes('# Unsere Plattform')) {
    return { ausgefuellt: false, schritte: [], aktuell: null, sicherheitshinweise: [], offenePunkte: [] };
  }
  const ausgefuellt = !text.includes('**Noch nicht ausgefüllt.**');
  const punkte = new Map(tabelle(abschnitt(text, 'Pflichtpunkte')).map((p) => [p['Nr.'] ?? '', p]));

  const schritte: Schritt[] = SCHRITTE.map((s) => {
    const offen = s.punkte.filter((nr) => !erledigt(punkte.get(nr)?.Stand ?? ''));
    const angefangen = s.punkte.some((nr) => punkte.has(nr));
    return {
      nr: s.nr,
      titel: s.titel,
      ampel: offen.length === 0 ? 'erledigt' : angefangen ? 'gelb' : 'offen',
      offen: offen.map((nr) => `${nr} ${punkte.get(nr)?.Punkt || PUNKTNAMEN[nr] || ''}`.trim()),
      skill: s.skill,
    };
  });

  const module = tabelle(abschnitt(text, 'Module')).filter((m) => (m.Modul ?? '') !== '');
  schritte.push({
    nr: '5',
    titel: 'Erstes eigenes Modul',
    ampel: module.length ? 'erledigt' : 'offen',
    offen: module.length ? [] : ['noch kein eigenes Modul'],
    skill: '/neues-modul',
  });

  const sicherheitshinweise = tabelle(abschnitt(text, 'Sicherheitshinweise'))
    .filter((h) => (h.Hinweis ?? '') !== '' && !/erledigt/i.test(h.Stand ?? ''))
    .map((h) => h.Hinweis ?? '');

  const offenePunkte = abschnitt(text, 'Offene Punkte')
    .map((z) => z.trim())
    .filter((z) => /^- \S/.test(z))
    .map((z) => z.slice(2));

  return {
    ausgefuellt,
    schritte,
    aktuell: schritte.find((s) => s.ampel !== 'erledigt') ?? null,
    sicherheitshinweise,
    offenePunkte,
  };
}
