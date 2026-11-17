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
  // Verbindungen zu anderen Modulen (docs/modulvertrag.md, Übersicht in docs/schnittstellen.md).
  // Nutzen, z. B. Aufgaben anlegen, und reagieren, z. B. wenn eine Aufgabe erledigt ist:
  // nutzt: ['aufgabe.anlegen'],
  // hoert: ['aufgabe.erledigt'],
  // Selbst anbieten und melden, immer mit Beschreibung:
  // bietetAn: [{ name: '<objekt>.<taetigkeit>', beschreibung: '…', eingabe: { … }, antwort: { … } }],
  // meldet: [{ name: '<objekt>.<ereignis>', beschreibung: '…', daten: { … } }],
  nachvollziehbarkeit: 'keine',
});
