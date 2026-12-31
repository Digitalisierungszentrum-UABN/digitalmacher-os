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
| `Reiter` | Arbeitsbereiche eines Moduls auf einer Seite (siehe „Aufbau eines Moduls“) |
| `Werkzeugleiste` | Suche, Filter und Aktionen über einer Liste |
| `Knopf` | jede Schaltfläche, mit `art`: `primaer`, `sekundaer`, `gefahr` |
| `Tabelle` | Listen mit Suche, Sortierung und Leerzustand. Mit `detail` klappt ein Eintrag unter seiner Zeile auf |
| `Formular` | Eingaben mit Speichern unten rechts (immer sichtbar), Fehlermeldungen je Feld und Warnung vor ungespeicherten Änderungen |
| `Textfeld`, `Textbereich`, `Auswahl`, `Datum`, `Haken`, `Datei` | Felder im Formular |
| `Leerzustand` | was zu sehen ist, wenn es noch nichts gibt, mit Erklärung und nächstem Schritt |
| `useBestaetigung()` | Bestätigungsdialog, z. B. vor dem Löschen |
| `useUngespeichert()` | nur für Sonderfälle: `verwerfen()` nach dem Löschen, `pruefen()` vor dem Schließen eines Bereichs |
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
- **Volle Breite:** Seiten, Reiter und Listen nutzen den ganzen Platz neben
  der Navigation. Kurze Felder stehen auf breiten Bildschirmen nebeneinander.
  Das macht der Kern, Module begrenzen nichts.
- **Listen klappen nach unten auf.** Ein Klick auf eine Zeile öffnet den
  Eintrag direkt darunter (`Tabelle` mit `detail`), die Liste bleibt stehen.
  Nie eine andere Seite, nie ein neues Fenster. Höchstens ein Eintrag ist offen.
- **Speichern** steht immer unten rechts im Formular und ist immer zu sehen:
  Die Leiste läuft beim Scrollen am unteren Rand mit. Strg+S speichert auch.
  Abbrechen links daneben als `sekundaer`.
- **Ungespeicherte Änderungen** gehen nie still verloren. Vor dem Wechsel der
  Seite oder des Reiters, vor dem Zuklappen, Abbrechen und Abmelden fragt die
  Plattform nach, beim Schließen des Tabs der Browser. `Formular` bringt das
  mit. Eingaben gehören deshalb immer in ein `Formular`.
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

## Aufbau eines Moduls

Ein Modul ist leicht zu bedienen, wenn man auf einen Blick sieht, wo man
ist und was man hier tun kann. Deshalb gilt für jedes Modul dieselbe
Gliederung:

| Ebene | Was | Baustein |
|---|---|---|
| **Startseite des Moduls** | `Seite` mit Titel, einem Satz Beschreibung und der wichtigsten Aktion oben rechts | `Seite` |
| **Arbeitsbereiche** | je Bereich ein Reiter, z. B. Offen · Mir zugeteilt · Erledigt, oder Verträge · Dienstleister · Prüfungen | `Reiter` |
| **Einzelner Eintrag** | klappt in der Liste unter seiner Zeile auf; die Adresse `/<modul>/<id>` öffnet ihn dort | `Tabelle` mit `detail`, `offen`, `onOffen` |
| **Bearbeiten** | im aufgeklappten Eintrag | `Formular` |
| **Anlegen** | über der Liste auf derselben Seite, Adresse `/<modul>/neu` | `Formular` in einer `Karte` |
| **Einstellungen** | **nie im Modul**, nur im Admin-Reiter des Moduls (`web/Einstellungen.tsx`) | `adminReiter` |

Regeln:

- **Nie mehrere Arbeitsbereiche untereinander.** Hat eine Seite mehr als
  einen Bereich (mehrere Listen, Liste plus Auswertung, mehrere Formulare),
  bekommt jeder Bereich einen Reiter. Höchstens etwa sechs Reiter; sind es
  mehr, ist es vermutlich mehr als ein Modul.
- **Ein Reiter, eine Aufgabe.** Jeder Reiter zeigt eine Liste, eine
  Auswertung oder ein Formular, nicht alles zusammen.
- **Der gewählte Reiter steht in der Adresse** (`?ansicht=…`), damit Links
  und Neuladen dort landen, wo man war.
- **Zahlen im Reiter** helfen, wenn sie Arbeit anzeigen: „Offen (4)“.
- **Keine Admin- oder Einstellungs-Reiter im Modul**, auch nicht nur für die
  Leitung. Alles, was festlegt, wie das Modul arbeitet (Kategorien,
  Vorlagen, Fristen, Schwellwerte, Empfänger, Texte), gehört in den
  Admin-Reiter des Moduls. Im Modul steht nur die tägliche Arbeit.
- Vorbild: das Modul Aufgaben (Reiter Offen, Mir zugeteilt, Erledigt,
  Aufgaben klappen in der Liste auf, Einstellungen im Admin).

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
| Listen klappen auf | `onZeileKlick` (gibt es nicht mehr) und `window.open` (Fehler) |
| Löschen mit Bestätigung | `Knopf` mit `art="gefahr"` in einer Datei ohne `useBestaetigung` |
| Getrennt vom Backend | Zugriff auf `process.env`, Datenbank oder fremde Adressen (`fetch('http`) in `web/` |
| Einstellungen nur im Admin | Seite, Route, Reiter oder Überschrift „Einstellungen“ in `web/` außerhalb von `Einstellungen.tsx` (Fehler) |
| Bereiche als Reiter | drei oder mehr Abschnitte (`Ueberschrift`, `Karte titel=`) in einer Datei ohne `Reiter` (Hinweis) |

Eine Regel, die niemand prüft, wird beim dritten Modul gebrochen.
