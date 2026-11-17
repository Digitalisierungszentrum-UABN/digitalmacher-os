// Modulvertrag: wird von Frontend und Backend gleichermaßen gelesen.
// Bewusst reines JavaScript ohne Build-Schritt. Typen in index.d.ts.
// ES-Modul; die API (CommonJS) lädt es per require, das kann Node ab Version 22.12.

export const ROLLEN = ['team', 'leitung', 'admin'];
export const NACHVOLLZIEHBARKEIT = ['alle', 'einstellungen', 'keine'];

export function defineModul(modul) {
  return Object.freeze({ ...modul });
}

export function plattformName(profil) {
  return profil?.plattform?.name?.trim() || profil?.identitaet?.name || 'Plattform';
}
