import { defineModul } from '@kern/vertrag';

// Gerüst für neue Module. /neues-modul kopiert diesen Ordner nach module/<id>/ und ersetzt:
//   vorlage  → <id>                 (z. B. fahrzeuge)
//   Vorlage  → <Id in PascalCase>   (z. B. Fahrzeuge)
//   api/vorlage.module.ts → api/<id>.module.ts
// Danach Manifest ausfüllen, nicht Benötigtes entfernen und `npm run pruefen` ausführen.
// Regeln: docs/modulvertrag.md und docs/ui-regeln.md

export default defineModul({
  id: 'vorlage',
  name: 'Vorlage',
  beschreibung: 'Ein Satz: wofür das Modul da ist.',
  icon: 'liste',
  standardRollen: ['team', 'leitung', 'admin'],
  adminReiter: 'Vorlage',
  liest: [],
  stelltBereit: [],
  // Schnittstellen zu anderen Modulen (docs/modulvertrag.md), z. B. Aufgaben anlegen:
  // nutzt: ['aufgabe.anlegen'],
  // bietetAn: ['<objekt>.<taetigkeit>'],
  nachvollziehbarkeit: 'keine',
});
