---
id: 2026-11-17-schnittstellen-zwischen-modulen
titel: Schnittstellen zwischen Modulen
art: verbesserung
dringlichkeit: normal
betrifft: kern
---

## Worum es geht
Module können einander nutzen, ohne Code voneinander zu importieren. Ein
Modul bietet eine benannte Funktion an (Manifest `bietetAn`, z. B.
`aufgabe.anlegen`), ein anderes nutzt sie (Manifest `nutzt`) über den neuen
Dienst `SchnittstellenService` des Kerns. Im Frontend zeigt
`useSchnittstelle()`, ob es sie gibt; fehlt das andere Modul, wird der Teil
ausgeblendet. Das Modul Aufgaben bietet `aufgabe.anlegen` an und zeigt bei
jeder Aufgabe, aus welchem Modul sie kommt.

## Warum
Im ersten Testlauf entstand ein Modul Datenschutz mit vielen Aufgaben, die
aber nicht im vorhandenen Modul Aufgaben landeten. Werkzeuge, die
zusammenarbeiten, sparen doppelte Pflege.

## Für wen sinnvoll
Sobald es mehr als zwei Module gibt oder ein Modul Aufgaben, Termine oder
Kontakte erzeugt, die ein anderes schon führt.

## Umsetzung
Aus der Vorlage übernehmen: `kern/api/src/schnittstellen/`, Einträge in
`kern.module.ts` und `oeffentlich.ts`, `schnittstellen` in der Sitzung
(`anmeldung.controller.ts`, `kern/vertrag/index.d.ts`), `useSchnittstelle`
in `kern/web/src/ui/kontext.tsx` und `index.ts`, die Prüfung in
`scripts/pruefen.mjs`, den Abschnitt im Modulvertrag und den Skill
`/neues-modul`. Für das Modul Aufgaben die Felder `herkunft` und
`herkunftLink` mit Migration. Web und API gemeinsam ausrollen.

## Prüfung
- `npm run pruefen` bestanden.
- Im Manifest von Aufgaben steht `bietetAn: ['aufgabe.anlegen']`.
- Ein Modul mit `nutzt: ['aufgabe.anlegen']` legt eine Aufgabe an; sie
  erscheint in Aufgaben mit „aus <Modul>“ und Link zur Quelle.
