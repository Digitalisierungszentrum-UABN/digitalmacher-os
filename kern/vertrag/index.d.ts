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
  /** Objekte, die das Modul für andere Module führt */
  stelltBereit: string[];
  /** Nachvollziehbarkeit von Änderungen nach docs/plattform.md */
  nachvollziehbarkeit: Nachvollziehbarkeit;
}

export declare function defineModul<T extends Modul>(modul: T): Readonly<T>;

/** Unternehmensprofil: das gemeinsame Gedächtnis. Gelesen über useProfil() bzw. ProfilService. */
export interface Profil {
  identitaet: {
    name: string;
    rechtsform?: string;
    adresse?: string;
    standorte?: string[];
    region?: string;
    gruendungsjahr?: number;
  };
  erscheinungsbild: {
    /** Farbe für Knöpfe, Links, Hervorhebungen, als #rrggbb */
    primaerfarbe?: string;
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
}
