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
  // Andere Module können Aufgaben anlegen, z. B. „Auftragsverarbeitung prüfen“ aus einem Modul Datenschutz.
  // Einmal angeboten, nur noch erweitern, nie inkompatibel ändern (docs/modulvertrag.md).
  bietetAn: [
    {
      name: 'aufgabe.anlegen',
      beschreibung: 'Legt eine Aufgabe an, mit Herkunft und Link zurück zur Quelle im aufrufenden Modul.',
      eingabe: {
        titel: { typ: 'text', pflicht: true, beschreibung: 'kurz, höchstens 200 Zeichen' },
        beschreibung: { typ: 'text' },
        zustaendigId: { typ: 'text', beschreibung: 'id einer Person im Team; leer = niemand zugeordnet' },
        faelligAm: { typ: 'datum', beschreibung: 'JJJJ-MM-TT' },
        herkunftLink: { typ: 'text', beschreibung: 'Pfad in der Plattform zur Quelle, z. B. /datenschutz/dienstleister/abc' },
      },
      antwort: {
        id: { typ: 'text', pflicht: true },
        link: { typ: 'text', pflicht: true, beschreibung: 'Pfad zur Aufgabe, z. B. /aufgaben/abc' },
      },
      // Auch aus dem Zeitplan eines anderen Moduls, z. B. jeden Morgen Fristen prüfen.
      ohnePerson: true,
    },
  ],
  meldet: [
    {
      name: 'aufgabe.erledigt',
      beschreibung: 'Eine Aufgabe wurde als erledigt markiert.',
      daten: {
        id: { typ: 'text', pflicht: true },
        titel: { typ: 'text', pflicht: true },
        herkunftModul: { typ: 'text', beschreibung: 'id des Moduls, das die Aufgabe angelegt hat; leer bei Aufgaben von Hand' },
        herkunftLink: { typ: 'text' },
        erledigtAm: { typ: 'datum', pflicht: true },
      },
    },
  ],
  nachvollziehbarkeit: 'keine',
});
