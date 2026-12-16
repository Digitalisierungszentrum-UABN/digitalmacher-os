---
id: 2026-12-16-plan-je-modul
titel: Bestätigter Plan mit Akzeptanzkriterien je Modul
art: verbesserung
dringlichkeit: normal
betrifft: module
---

## Worum es geht
Neue Module bekommen eine Datei `PLAN.md`: was gewollt ist, in welchen
Stufen, was bewusst fehlt, mindestens drei Akzeptanzkriterien in
Alltagssprache und die Freigabe mit Tag und Name. `npm run pruefen` schlägt
fehl, solange der Plan nicht ausgefüllt und freigegeben ist. An den
Kriterien probiert die Person das Modul aus, und `/modul-pruefen` prüft das
Modul dagegen.

Dazu zwei kleine Regeln für die Arbeitsweise: Entscheidungen nennen auch,
was verworfen wurde, und jede Sitzung endet mit drei Zeilen (getan,
entschieden, offen für die Person).

## Warum
Der bestätigte Plan stand bisher nur im Chat und war nach der Sitzung weg.
`HISTORIE.md` sagt, was geändert wurde, nicht was gewollt war. In einer
Installation hat Claude bei `/neues-modul` die Pflichtlektüre nur in
Ausschnitten gelesen und die drei Stufen Minimum, Sinnvoll, Später
ausgelassen. Aufgefallen ist das nur, weil Claude es hinterher selbst
gesagt hat. Regeln, die nur im Text eines Skills stehen, halten nicht
verlässlich. Diese prüft jetzt das Skript.

Die Anregung stammt aus dem Netzwerk (Spec-Driven Development). Übernommen
ist nur, was zu Einsteigern passt: kein eigener Ordner für Specs, keine
zweite Statusdatei, keine Pflicht zu automatischen Tests.

## Für wen sinnvoll
Für alle Plattformen, auf denen weitere Module entstehen. Wer nur die
vorhandenen Module nutzt, braucht es nicht.

## Umsetzung
Aus der Vorlage übernehmen:

- `module/_vorlage/PLAN.md`
- die Prüfung des Plans in `scripts/pruefen.mjs` (`planPruefen` und der
  Aufruf im Abschnitt Manifeste) und den Hinweis in
  `scripts/modul-anlegen.mjs`
- in `/neues-modul`: Abschnitt 0 (Lesen), die Ergänzung zum Plan in
  Abschnitt 4, `PLAN.md` ausfüllen in Abschnitt 5, Prüfung gegen den Plan
  und Ausprobieren nach Kriterien in Abschnitt 7
- in `/modul-pruefen`: den Block „Plan“
- in `docs/modulvertrag.md`: Abschnitt „Plan: `PLAN.md`“
- in `CLAUDE.md` unter „Arbeitsweise“: Plan je Modul, Pflichtlektüre ganz
  lesen, Entscheidungen mit dem Verworfenen, drei Zeilen am Ende
- in `docs/plattform.md` den Satz über „Entscheidungen“

Vorhandene Module bleiben, wie sie sind. Sie haben keinen Plan, und es wird
keiner nachträglich erfunden. Die Prüfung verlangt den Plan nur, wo die
Datei vorhanden ist. Steht bei einem alten Modul ein Ausbau an, vorher mit
der Person einen Plan dafür anlegen.

Grenze: Das Skript prüft die Form. Ob Claude die Dateien unter „Gelesen“
wirklich gelesen hat, kann es nicht feststellen.

## Prüfung
- `npm run pruefen` ohne Fehler.
- `npm run modul:anlegen -- probe "Probe"`, dann `npm run pruefen`: Die
  Prüfung meldet, dass `module/probe/PLAN.md` noch nicht ausgefüllt ist.
  Danach den Ordner `module/probe` wieder löschen.
