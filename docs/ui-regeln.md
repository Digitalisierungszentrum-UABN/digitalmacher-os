# UI-Regeln

Damit jedes Modul gleich aussieht und sich gleich bedient, reicht ein
Styleguide als Dokument nicht. Ohne feste Vorgaben ändert die KI das Design
bei jeder Iteration. Die Regeln stecken deshalb in Code (UI-Bausteine), in
den Anweisungen an Claude (`CLAUDE.md`) und in einer automatischen Prüfung
(`npm run pruefen`).

**Ziel:** Ein neues Modul ist für Nutzende nicht von den anderen zu
unterscheiden.

## Bausteine

Alle Bausteine kommen aus `@kern/ui`. Module bauen ihre Oberfläche nur
daraus.

| Baustein | Wofür |
|---|---|
| `Seite` | Rahmen jeder Seite: Titel, Kurzbeschreibung, Primäraktion oben rechts |
| `Reiter` | Unterteilung einer Seite |
| `Werkzeugleiste` | Suche, Filter und Aktionen über einer Liste |
| `Knopf` | jede Schaltfläche, mit `art`: `primaer`, `sekundaer`, `gefahr` |
| `Tabelle` | Listen mit Suche, Sortierung und Leerzustand |
| `Formular` | Eingaben mit Speichern unten rechts und Fehlermeldungen je Feld |
| `Textfeld`, `Textbereich`, `Auswahl`, `Datum`, `Haken`, `Datei` | Felder im Formular |
| `Leerzustand` | was zu sehen ist, wenn es noch nichts gibt, mit Erklärung und nächstem Schritt |
| `useBestaetigung()` | Bestätigungsdialog, z. B. vor dem Löschen |
| `Statusmarke` | Zustand eines Eintrags (z. B. offen, erledigt), mit `ton`: `neutral`, `gut`, `warnung`, `fehler` |
| `Laden` | Ladezustand |
| `Fehlermeldung` | Fehler mit Erklärung in Alltagssprache |
| `Hinweis` | Infokasten, mit `ton` wie die Statusmarke |
| `Karte` | abgegrenzter Bereich, z. B. auf der Startseite eines Moduls |
| `Stapel`, `Reihe`, `Raster` | Anordnung untereinander, nebeneinander, im Raster |
| `Ueberschrift`, `Text` | Text in festen Größen |
| `Icon` | Symbole aus der Icon-Liste des Kerns |

Fehlt ein Baustein, wird er **im Kern** ergänzt (bewusste Kernänderung mit
Bestätigung), nicht im Modul nachgebaut.

## Feste Bedienmuster

- **Jede Seite** beginnt mit `Seite`: Titel, ein Satz Beschreibung, höchstens
  eine Primäraktion oben rechts.
- **Speichern** steht immer unten rechts im Formular. Abbrechen links daneben
  als `sekundaer`.
- **Löschen** immer mit Bestätigung (`useBestaetigung`), Knopf mit
  `art="gefahr"`. Der Dialog nennt, was gelöscht wird.
- **Listen** haben immer einen Leerzustand mit Erklärung und dem nächsten
  Schritt („Noch keine Aufgaben. Lege die erste Aufgabe an.“).
- **Laden und Fehler** sind immer sichtbar: `Laden` während Daten kommen,
  `Fehlermeldung` mit Erklärung, nie eine leere Seite.
- **Erfolg** meldet eine kurze Bestätigung („Gespeichert“), keine
  Weiterleitung ins Leere.
- **Fachbegriffe** immer in derselben Sprache und Schreibweise. Was im
  Modul „Kunde“ heißt, heißt nicht an anderer Stelle „Klient“.
- **Ansprache und Ton** nach `gestaltung/unternehmen.md`: du oder Sie,
  durchgehend, Begriffe wie dort festgelegt.
- **Datum** in der Oberfläche als `08.11.2026`, Uhrzeit als `9.30 Uhr`.

## Design-Tokens

Farben und Logo kommen aus den Einstellungen der Plattform (Admin →
Plattform), Schriften, Rundungen und Abstände aus `gestaltung/thema.css`.
Der Kern setzt beides als CSS-Variablen, die Bausteine nutzen sie. Module
setzen **keine eigenen Farben, Schriften oder Abstände.** Ändert sich etwas
davon, ändern sich alle Module mit.

## Was `npm run pruefen` in Modulen meldet

| Regel | Gemeldet wird |
|---|---|
| Nur Bausteine | rohe HTML-Elemente für Bedienung: `<button`, `<input`, `<select`, `<textarea`, `<table`, `<form` |
| Keine eigenen Farben | Farbwerte wie `#1a2b3c`, `rgb(`, `hsl(` in Moduldateien |
| Kein eigenes Layout | `style=` und eigene `.css`-Dateien in Modulen |
| Leerzustand | `Tabelle` ohne `leer`-Angabe |
| Löschen mit Bestätigung | `Knopf` mit `art="gefahr"` in einer Datei ohne `useBestaetigung` |
| Getrennt vom Backend | Zugriff auf `process.env`, Datenbank oder fremde Adressen (`fetch('http`) in `web/` |

Eine Regel, die niemand prüft, wird beim dritten Modul gebrochen.
