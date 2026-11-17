---
id: 2026-11-18-assistent-als-werkstatt
titel: Assistent wird nach der Einrichtung zur Werkstatt
art: verbesserung
dringlichkeit: niedrig
betrifft: kern
---

## Worum es geht
Der Assistent (`npm run assistent`) bleibt nach der Einrichtung nützlich.
Sobald die Plattform läuft, klappen die Etappen ein und er zeigt:

- **was beim Bau eines Moduls gerade passiert**, mit den Schritten aus
  `/neues-modul` (Idee bis Abschluss) und wer dran ist
- **Rahmen:** Unternehmen und Styleguide aus `gestaltung/`, Farben, Vorschau
  der Bausteine
- **Module** im Repo mit Stand (gesperrt, in Arbeit, wird gebaut),
  Verbindungen und letzter Änderung
- **Verbindungen** zwischen den Modulen und Hinweise der Prüfung auf doppelt
  gepflegte Daten

Baut Claude gerade nichts, zeigt er „Bereit“ mit dem Weg zu `/neues-modul`.

## Warum
Nach der Einrichtung fehlte ein Ort, an dem man sieht, wonach Claude baut und
was gerade entsteht.

## Für wen sinnvoll
Für alle, die nach der Einrichtung weitere Module bauen.

## Umsetzung
Aus der Vorlage übernehmen: `scripts/assistent/assistent.mjs` (Daten der
Werkstatt, `zeige` mit `--modul`, `--modul-name`, `--schritt`),
`scripts/assistent/seite.html`, die Hinweise in CLAUDE.md und in den Skills
`/neues-modul` und `/plattform-einrichten`. Setzt `scripts/lib/schnittstellen.mjs`
und den Rahmen in `gestaltung/` voraus. Der Assistent läuft nur auf dem
Arbeitsrechner; nichts davon wird ausgerollt.

## Prüfung
- `npm run assistent` starten. Ist Etappe G erledigt, heißt die Seite
  „Werkstatt deiner Plattform“ und zeigt die Reiter Rahmen, Module,
  Verbindungen.
- `npm run assistent:zeige -- --modul test --modul-name Test --schritt 3 --art claude --titel "Probe"`
  zeigt die Modulschritte mit „Abgleichen und verbinden“ als aktuellem
  Schritt. Danach `npm run assistent:zeige -- --leeren`.
