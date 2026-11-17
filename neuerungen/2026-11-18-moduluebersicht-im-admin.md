---
id: 2026-11-18-moduluebersicht-im-admin
titel: Modulübersicht im Admin
art: verbesserung
dringlichkeit: niedrig
betrifft: kern
---

## Worum es geht
Der Admin hat einen eigenen Bereich **Module** mit zwei Reitern:

- **Übersicht:** je Modul Beschreibung, Stand (gesperrt seit wann oder in
  Arbeit), Zugriff (Rollen und wie viele Personen), Verbindungen zu anderen
  Modulen und die letzte Änderung aus `HISTORIE.md`.
- **Freigaben:** die bisherige Rechteverwaltung (Rollen × Module und
  Ausnahmen für Personen), bisher unter Allgemein.

Nur Anzeige: Gesperrt wird weiter im Repo mit Claude.

## Warum
Wer die Plattform betreut, sah bisher nur im Repo, welche Module fertig
sind, und musste die Rechte unter „Allgemein“ suchen.

## Für wen sinnvoll
Für alle Plattformen, sobald es mehr als ein Modul gibt.

## Umsetzung
Aus der Vorlage übernehmen: `scripts/module-einsammeln.mjs` (Sperre und
Historie je Modul beim Build), `kern/api/src/app.module.ts` und
`kern/api/src/module/module.controller.ts` (Endpunkt `GET /api/admin/module`,
nur Admins), `kern/web/src/admin/admin.tsx`, `module.tsx`,
`verbindungen.ts` und `freigaben.tsx`. Hinweise im Modulvertrag und in
`/neues-modul`. Web und API gemeinsam ausrollen.

## Prüfung
- `npm run pruefen` bestanden.
- Admin → Module → Übersicht zeigt alle Module mit Stand und Zugriff.
  Ein gesperrtes Modul steht mit „gesperrt seit …“ da.
- Admin → Module → Freigaben funktioniert wie bisher; „Allgemein“ hat keinen
  Reiter Freigaben mehr.
