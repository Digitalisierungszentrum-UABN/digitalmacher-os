// UI-Bausteine des Kerns. Module bauen ihre Oberfläche nur hieraus: import { ... } from '@kern/ui';
// Regeln: docs/ui-regeln.md

export { Seite, Reiter, Werkzeugleiste, type ReiterEintrag } from './seite';
export { Knopf, type KnopfProps } from './knopf';
export { Tabelle, type Spalte } from './tabelle';
export { Formular, Textfeld, Textbereich, Auswahl, Datum, Haken, Datei, Suchfeld } from './formular';
export { Stapel, Reihe, Raster, Karte, Ueberschrift, Text, Statusmarke, Hinweis, Laden, Fehlermeldung, Leerzustand, type Ton } from './grundlagen';
export { useBestaetigung, useMeldung, type BestaetigungFrage } from './dialog';
export { useUngespeichert } from './ungespeichert';
export { Icon, ICON_NAMEN, type IconName } from './icons';
export { api, ApiFehler, useDaten } from './daten';
export { useSitzung, useSchnittstelle, useProfil, useModulEinstellungen } from './kontext';
export { datumText, zeitText, datumZeitText } from './format';
