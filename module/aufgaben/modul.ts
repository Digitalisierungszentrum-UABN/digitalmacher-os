import { defineModul } from '@kern/vertrag';

// Beispielmodul der Vorlage. Zeigt den Modulvertrag vollständig: Manifest, Tabellen, geschützte API,
// Seiten aus den UI-Bausteinen, Admin-Reiter und Änderungshistorie.
// Braucht ihr es nicht: Ordner löschen und eine Migration anlegen, die die Tabelle entfernt
// (npm run db:migration -- aufgaben-entfernen). Vorher Daten sichern.

export default defineModul({
  id: 'aufgaben',
  name: 'Aufgaben',
  beschreibung: 'Aufgaben im Team verteilen und nachhalten.',
  icon: 'liste',
  standardRollen: ['team', 'leitung', 'admin'],
  adminReiter: 'Aufgaben',
  liest: ['profil.ansprache', 'team'],
  stelltBereit: [],
  // Andere Module können Aufgaben anlegen, z. B. „Auftragsverarbeitung prüfen“ aus einem Modul Datenschutz.
  bietetAn: ['aufgabe.anlegen'],
  nachvollziehbarkeit: 'keine',
});
