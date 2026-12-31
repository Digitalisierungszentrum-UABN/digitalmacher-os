---
id: 2026-12-31-listen-und-speichern
titel: Volle Breite, aufklappende Listen, Speichern immer in Sicht
art: verbesserung
dringlichkeit: normal
betrifft: kern
---

## Worum es geht
- **Volle Breite:** Seiten, Reiter und Listen nutzen den ganzen Platz neben
  der Navigation. Kurze Felder stehen auf breiten Bildschirmen nebeneinander.
- **Listen klappen auf:** Ein Klick auf eine Zeile öffnet den Eintrag direkt
  darunter. Niemand landet mehr auf einer anderen Seite.
- **Speichern immer in Sicht:** Die Leiste mit Speichern läuft am unteren Rand
  mit. Strg+S speichert auch.
- **Warnung:** Gibt es ungespeicherte Änderungen, fragt die Plattform nach:
  beim Wechsel von Seite oder Reiter, beim Zuklappen, Abbrechen und Abmelden.
  Beim Schließen des Tabs warnt der Browser.

## Warum
Seiten endeten bei 1200 Pixeln, große Bildschirme blieben halb leer. Wer in
einer Liste etwas nachsehen wollte, verlor die Liste. Bei langen Formularen
lag Speichern weit unten, und ein falscher Klick verwarf die Eingaben ohne
Hinweis.

## Für wen sinnvoll
Für alle Plattformen.

## Umsetzung
Aus der Vorlage übernehmen:

- `kern/web/src/ui/`: `ungespeichert.tsx` (neu), `formular.tsx`,
  `tabelle.tsx`, `seite.tsx`, `dialog.tsx`, `icons.tsx`, `index.ts`,
  `stil.css`
- `kern/web/src/`: `main.tsx` (Router, den die Warnung braucht), `shell.tsx`,
  `anmelden.tsx`, `hinweise.tsx`, `admin/team.tsx`
- `module/aufgaben/web/index.tsx` und `module/_vorlage/web/index.tsx`
- `scripts/pruefen.mjs`, `scripts/assistent/vorschau.html`,
  `docs/ui-regeln.md`, `docs/modulvertrag.md`, `/neues-modul`

**Eigene Module anpassen:** `onZeileKlick` gibt es bei `Tabelle` nicht mehr,
`npm run pruefen` nennt die Stellen. Die Detailseite wird zu `detail`, die
Adresse `/<modul>/<id>` bleibt über `offen` und `onOffen` erhalten (Vorbild
`module/aufgaben`). Nach dem Löschen `useUngespeichert().verwerfen()`
aufrufen, sonst fragt die Plattform unnötig nach. Formulare brauchen nichts:
Warnung und Leiste bringt der Baustein mit. Gesperrte Module über
`/modul-entsperren`.

Steht in `gestaltung/thema.css` ein eigener Wert für `--inhalt-breite`, gilt
er weiter. Für volle Breite die Zeile entfernen.

## Prüfung
- `npm run pruefen` ohne Fehler.
- Aufgaben: Zeile anklicken, sie klappt auf. Titel ändern, auf „Start“
  klicken: Die Plattform fragt nach. „Weiter bearbeiten“ behält die Eingabe.
- Admin → Plattform auf einem flachen Fenster: Speichern ist zu sehen, ohne
  zu scrollen.
