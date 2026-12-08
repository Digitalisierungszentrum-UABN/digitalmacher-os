---
id: 2026-12-08-aufbau-der-module
titel: Aufbau der Module mit Reitern, Einstellungen nur im Admin
art: verbesserung
dringlichkeit: normal
betrifft: module
---

## Worum es geht
Neue Module bekommen eine feste Gliederung: Startseite mit Titel und
Hauptaktion, Arbeitsbereiche als Reiter (nie untereinander), Einträge auf
eigener Detailseite. Einstellungen stehen ausschließlich im Admin-Reiter des
Moduls, nur für Admins, auch nicht für die Leitung im Modul.

## Warum
In einer Installation hingen viele Funktionen eines Moduls untereinander auf
einer Seite, und Einstellungen landeten als eigener Reiter im Modul. Die
UI-Regeln kannten Reiter nur als Baustein, ohne Regel, wann sie Pflicht sind.
Der Modulvertrag erlaubte „Einstellungen für die Leitung“ im Modul, und
nichts wurde geprüft.

## Für wen sinnvoll
Für alle Plattformen mit eigenen Modulen.

## Umsetzung
Aus der Vorlage übernehmen: Abschnitt „Aufbau eines Moduls“ in
`docs/ui-regeln.md`, die Regeln zu Einstellungen und Rollen in
`docs/modulvertrag.md`, Plan und Bauen in `/neues-modul`, die Prüfung in
`scripts/pruefen.mjs` (Fehler bei Einstellungen im Modul, Hinweis bei
vielen Abschnitten ohne Reiter), das Vorbild `module/aufgaben/web/index.tsx`
und den Hinweis in `module/_vorlage/web/index.tsx`.

Danach `npm run pruefen`. Meldet die Prüfung Einstellungen in eigenen
Modulen, diese mit `/modul-pruefen` in den Admin-Reiter verlegen (gesperrte
Module über `/modul-entsperren`). Die gespeicherten Werte bleiben, wenn
dieselbe `EinstellungenService.modul('<id>', …)` genutzt wird.

## Prüfung
- `npm run pruefen` ohne Fehler zu Einstellungen im Modul.
- Modul Aufgaben zeigt die Reiter Offen, Mir zugeteilt und Erledigt.
