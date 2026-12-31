// Icon-Liste des Kerns. Module wählen im Manifest (`icon`) und in <Icon name="..."/> einen dieser Namen.
// Fehlt ein Symbol, wird es hier ergänzt (bewusste Kernänderung), nicht im Modul gezeichnet.

const PFADE = {
  haus: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  liste: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  haken: 'M5 12.5l4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  stift: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  muell: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  suche: 'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM20 20l-4-4',
  zahnrad: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13a7.6 7.6 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.4 7.4 0 0 0-1.7-1L15 3.5h-4l-.3 2.5a7.4 7.4 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 2l-2 1.6 2 3.4 2.4-1c.5.4 1.1.8 1.7 1l.3 2.5h4l.3-2.5c.6-.2 1.2-.6 1.7-1l2.4 1 2-3.4z',
  schild: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  personen: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a7 7 0 0 1 4 7',
  dokument: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  ordner: 'M3 6h6l2 2h10v11H3z',
  kalender: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
  uhr: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  telefon: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  auto: 'M5 16h14v-4l-2-5H7l-2 5zM3 12h18M7 16v2M17 16v2M7.5 13.5h.01M16.5 13.5h.01',
  werkzeug: 'M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8 7.2 20l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  diagramm: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  euro: 'M18 7a6 6 0 1 0 0 10M4 10h9M4 14h9',
  paket: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01',
  warnung: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  pfeilLinks: 'M19 12H5M11 6l-6 6 6 6',
  pfeilRechts: 'M5 12h14M13 6l6 6-6 6',
  aufklappen: 'M9 6l6 6-6 6',
  pfeilRunter: 'M12 5v14M6 13l6 6 6-6',
  sortieren: 'M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4',
  abmelden: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
  menue: 'M4 6h16M4 12h16M4 18h16',
  hochladen: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  herunterladen: 'M12 4v12M7 11l5 5 5-5M4 20h16',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  stern: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z',
  historie: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',
} as const;

export type IconName = keyof typeof PFADE;
export const ICON_NAMEN = Object.keys(PFADE) as IconName[];

export function Icon({ name, groesse = 18, titel }: { name: IconName | string; groesse?: number; titel?: string }) {
  const pfad = PFADE[name as IconName] ?? PFADE.info;
  return (
    <svg
      width={groesse}
      height={groesse}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={titel ? undefined : true}
      role={titel ? 'img' : undefined}
    >
      {titel ? <title>{titel}</title> : null}
      <path d={pfad} />
    </svg>
  );
}
