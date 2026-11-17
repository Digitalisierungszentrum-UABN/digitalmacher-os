// Modulvertrag und gemeinsame Typen für Frontend und Backend.
// Beschreibung: docs/modulvertrag.md

export type Rolle = 'team' | 'leitung' | 'admin';
export type Nachvollziehbarkeit = 'alle' | 'einstellungen' | 'keine';

export declare const ROLLEN: readonly Rolle[];
export declare const NACHVOLLZIEHBARKEIT: readonly Nachvollziehbarkeit[];

/** Manifest eines Moduls (module/<id>/modul.ts). Nur Daten, kein Code. */
export interface Modul {
  /** Kennung, gleich dem Ordnernamen: klein, ohne Umlaute, Wörter mit Bindestrich */
  id: string;
  /** Name in Navigation und Startseite */
  name: string;
  /** Ein Satz: wofür das Modul da ist */
  beschreibung: string;
  /** Name aus der Icon-Liste des Kerns */
  icon: string;
  /** Rollen, die das Modul ohne Einzelfreigabe benutzen dürfen */
  standardRollen: Rolle[];
  /** Titel des eigenen Admin-Reiters; dann ist web/Einstellungen.tsx Pflicht */
  adminReiter?: string;
  /** Was das Modul aus dem Profil liest, z. B. 'profil.ansprache', 'team' */
  liest: string[];
  /**
   * @deprecated Gemeinsame Objekte bietet ein Modul jetzt über `bietetAn` zum Lesen an,
   * z. B. `fahrzeug.liste`. Leer lassen oder weglassen.
   */
  stelltBereit?: string[];
  /**
   * Schnittstellen, die das Modul anderen anbietet, mit Beschreibung (docs/modulvertrag.md).
   * Ein reiner Name (string) ist die alte Form; npm run pruefen erklärt, wie sie umzustellen ist.
   */
  bietetAn?: (Schnittstelle | string)[];
  /** Namen von Schnittstellen anderer Module, die das Modul nutzt, wenn sie installiert sind */
  nutzt?: string[];
  /** Ereignisse, die das Modul meldet, z. B. 'aufgabe.erledigt' */
  meldet?: (Ereignis | string)[];
  /** Namen von Ereignissen anderer Module, auf die das Modul reagiert */
  hoert?: string[];
  /** Nachvollziehbarkeit von Änderungen nach docs/plattform.md */
  nachvollziehbarkeit: Nachvollziehbarkeit;
}

/** Typ eines Felds in Eingabe, Antwort oder Ereignis. Für Claude und die Prüfung, nicht zur Laufzeit. */
export type FeldTyp = 'text' | 'zahl' | 'datum' | 'ja-nein' | 'liste' | 'objekt';

export interface Feld {
  typ: FeldTyp;
  /** Muss immer gesetzt sein (Eingabe: der Aufruf muss es mitgeben; Antwort/Ereignis: ist immer da) */
  pflicht?: boolean;
  beschreibung?: string;
}

/**
 * Eine Schnittstelle, die ein Modul anderen anbietet. Name in der Form objekt.taetigkeit.
 * Einmal angeboten, wird sie nur noch erweitert, nie inkompatibel geändert (npm run pruefen wacht).
 */
export interface Schnittstelle {
  /** z. B. 'aufgabe.anlegen', 'fahrzeug.liste' */
  name: string;
  /** Ein Satz: was die Schnittstelle tut */
  beschreibung: string;
  /** Was ein Aufruf mitgibt */
  eingabe?: Record<string, Feld>;
  /** Was zurückkommt */
  antwort?: Record<string, Feld>;
  /**
   * Darf auch ohne angemeldete Person aufgerufen werden, z. B. aus einem Zeitplan oder einem Ereignis.
   * Dann prüft das anbietende Modul selbst, was erlaubt ist.
   */
  ohnePerson?: boolean;
}

/** Ein Ereignis, das ein Modul meldet, z. B. 'aufgabe.erledigt'. Andere Module können darauf reagieren. */
export interface Ereignis {
  name: string;
  /** Ein Satz: wann es gemeldet wird */
  beschreibung: string;
  /** Was mitgeliefert wird */
  daten?: Record<string, Feld>;
}

export declare function defineModul<T extends Modul>(modul: T): Readonly<T>;

/** Name der Plattform für Kopfzeile, Mails und Titel: Plattformname, sonst Name des Unternehmens. */
export declare function plattformName(profil: Pick<Profil, 'plattform' | 'identitaet'>): string;

/** Unternehmensprofil: das gemeinsame Gedächtnis. Gelesen über useProfil() bzw. ProfilService. */
export interface Profil {
  /** Die Plattform selbst, festgelegt im Schritt „Vision“ der Einrichtung */
  plattform: {
    /** Name der Plattform in Kopfzeile, Mails und Titel, z. B. „Werkbank“. Leer = Name des Unternehmens */
    name?: string;
    /** Wofür die Plattform da ist, ein Satz */
    zweck?: string;
  };
  identitaet: {
    name: string;
    rechtsform?: string;
    adresse?: string;
    standorte?: string[];
    region?: string;
    gruendungsjahr?: number;
  };
  erscheinungsbild: {
    /** Markenfarbe, z. B. aus dem Logo, als #rrggbb. Für Flächen und Hervorhebungen */
    primaerfarbe?: string;
    /**
     * Lesbare Variante der Markenfarbe für Knöpfe, Links und farbigen Text (Kontrast mind. 4,5 : 1),
     * als #rrggbb. Leer = Primärfarbe. Nötig, wenn die Markenfarbe auf Weiß zu hell ist.
     */
    aktionsfarbe?: string;
    /** zweite Markenfarbe, als #rrggbb */
    akzentfarbe?: string;
    /** Name einer frei nutzbaren Schrift, sonst Systemschrift */
    schrift?: string;
    /** gesetzt, wenn ein Logo hochgeladen ist */
    logoHell?: boolean;
    logoDunkel?: boolean;
  };
  ansprache: {
    form: 'du' | 'Sie';
    tonalitaet?: string;
    beispieltexte?: string[];
    verboteneBegriffe?: string[];
  };
  kernaussagen: {
    leitsatz?: string;
    aussagen?: string[];
    nieSagen?: string[];
  };
  angebot: {
    leistungen?: string[];
    branche?: string;
    zielgruppen?: string[];
    unterscheidung?: string;
  };
  kanaele: {
    website?: string;
    social?: { name: string; adresse: string }[];
    newsletter?: string;
  };
  rechtliches: {
    impressum?: string;
    datenschutz?: string;
    verantwortlich?: string;
  };
}

/** Die angemeldete Person, wie Frontend und Module sie sehen */
export interface Sitzung {
  id: string;
  email: string;
  name: string | null;
  rolle: Rolle;
  /** Module, die diese Person benutzen darf */
  module: string[];
  /** Schnittstellen zwischen Modulen, die diese Person nutzen kann, z. B. 'aufgabe.anlegen' */
  schnittstellen: string[];
}
