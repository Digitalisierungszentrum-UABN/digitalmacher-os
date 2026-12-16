---
name: modul-pruefen
description: Prüft ein bestehendes Modul gegen Modulvertrag, UI-Regeln und Sicherheitsregeln - automatische Prüfungen plus Durchsicht dessen, was die Prüfung nicht findet (Rechte im Backend, Eingaben, Leerzustände, Texte, Datenzugriffe). Ändert nichts ohne Bestätigung. Aufrufen mit /modul-pruefen [id], auch für "ist das Modul in Ordnung", "Modul durchsehen".
---

# Modul prüfen

Du prüfst ein Modul und berichtest, was in Ordnung ist und was nicht. Du
änderst dabei nichts. Verbesserungen schlägst du vor, umgesetzt wird erst
nach Bestätigung (bei gesperrten Modulen nur über `/modul-entsperren`).

Ohne Angabe eines Moduls fragen, welches. Mit „alle“ jedes Modul einzeln.

## 1. Automatisch

`npm run pruefen` ausführen und die Meldungen zu diesem Modul in
Alltagssprache erklären.

## 2. Durchsicht

Lies das Modul vollständig: `modul.ts`, `PLAN.md`, `HISTORIE.md`, `web/`,
`api/`.

**Plan** (`PLAN.md`)
- Jedes Akzeptanzkriterium einzeln: erfüllt (mit Datei und Zeile),
  nicht erfüllt oder am Code nicht entscheidbar (dann muss die Person es
  ausprobieren). Nicht aus dem Gedächtnis einer früheren Sitzung urteilen.
- Wurde etwas gebaut, das nicht im Plan steht oder unter „Nicht enthalten“
  ausgeschlossen ist?
- Steht unter „Ausprobiert“ etwas zu jedem Kriterium?
- Fehlt `PLAN.md`: Module aus der Zeit vor dem Plan haben keinen. Das ist
  kein Fehler. Keinen Plan nachträglich erfinden. Vor dem nächsten Ausbau
  vorschlagen, mit der Person einen anzulegen.

**Modulvertrag** (`docs/modulvertrag.md`)
- Manifest stimmt mit dem überein, was das Modul tut (`liest`,
  `adminReiter`, `standardRollen`, Verbindungen mit Beschreibung)
- Nur eigene Tabellen, Daten anderer Module nur über deren Schnittstellen und Ereignisse
- Keine Kopien von Einstellungen der Plattform (Name, Farben, Logo …)

**Sicherheit**
- Jeder Endpunkt geschützt (`AnmeldungGuard`, `ModulGuard`, `@Modul`)
- Handlungen, die nur bestimmte Rollen dürfen, auch im Backend geprüft,
  nicht nur ausgeblendet
- Eingaben im Backend geprüft (Typ, Länge, erlaubte Werte)
- Kein Geheimnis im Code, nur Umgebungsvariablen `MODUL_<ID>_…`
- Hochgeladene Dateien: Größe und Typ begrenzt, abgelegt unter `/data/dateien`
- Daten an Dritte (z. B. KI-Anbieter): welche, und ist das bewusst?

**Bedienung** (`docs/ui-regeln.md`)
- Jede Seite mit `Seite`, Leerzustände mit Erklärung, Löschen mit Bestätigung,
  Laden und Fehler sichtbar
- Texte in Ansprache und Ton aus `gestaltung/unternehmen.md`, Fachbegriffe einheitlich
- Kernaussagen und Begriffe, die nie verwendet werden, aus `gestaltung/unternehmen.md` beachtet

**Pflege**
- `HISTORIE.md` aktuell
- Gesperrt? Wenn ja, `sperre.json` passend (die Prüfung meldet Abweichungen)
- Nachvollziehbarkeit wie in `docs/plattform.md` festgelegt

## 3. Bericht

Kurz, nach Ampel:

- **Rot:** muss behoben werden (Sicherheit, Vertrag verletzt,
  Akzeptanzkriterium nicht erfüllt)
- **Gelb:** sollte behoben werden (Bedienung, Pflege)
- **Grün:** in Ordnung

Je Punkt: was, wo (Datei und Zeile), warum es wichtig ist, Vorschlag. Dann
fragen, was davon umgesetzt werden soll. Rote Sicherheitspunkte in
`docs/plattform.md` unter „Sicherheitshinweise“ eintragen, bis sie erledigt
sind.
