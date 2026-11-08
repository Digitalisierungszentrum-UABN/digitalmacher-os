'use strict';
// Modulvertrag: wird von Frontend und Backend gleichermaßen gelesen.
// Bewusst reines JavaScript ohne Build-Schritt. Typen in index.d.ts.

const ROLLEN = ['team', 'leitung', 'admin'];
const NACHVOLLZIEHBARKEIT = ['alle', 'einstellungen', 'keine'];

function defineModul(modul) {
  return Object.freeze({ ...modul });
}

module.exports = { defineModul, ROLLEN, NACHVOLLZIEHBARKEIT };
