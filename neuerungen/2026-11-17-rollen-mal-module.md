---
id: 2026-11-17-rollen-mal-module
titel: Rollen × Module im Admin
art: verbesserung
dringlichkeit: normal
betrifft: kern
---

## Worum es geht
Im Admin unter „Freigaben“ gibt es oben eine Tabelle „Nach Rolle“: je Modul,
ob Team, Leitung und Admin es benutzen dürfen, per Klick änderbar. Die
Voreinstellung bringt das Modul im Manifest mit (`standardRollen`);
Anpassungen speichert der Kern (Einstellung `kern.rollenFreigaben`) und
zeigt sie als „angepasst“ mit Knopf zurück zur Voreinstellung. Eine Spalte
zeigt die Verbindungen zwischen Modulen (Schnittstellen). Die Ausnahmen für
einzelne Personen bleiben darunter.

## Warum
Bisher stand die Voreinstellung fest im Manifest. Wer einem Modul eine
Rolle geben oder nehmen wollte, brauchte eine Änderung am Code.

## Für wen sinnvoll
Für alle Plattformen mit mehreren Rollen.

## Umsetzung
Aus der Vorlage übernehmen: `rollenJeModul` und `rollenSetzen` in
`kern/api/src/module/modul-registry.service.ts` (Zugriff nutzt die
Anpassung statt nur `standardRollen`), Endpunkt `PUT /freigaben/rollen` und
`rollen` in `GET /freigaben` (`module.controller.ts`), neue Seite
`kern/web/src/admin/freigaben.tsx`. Setzt die Neuerung „Schnittstellen
zwischen Modulen“ für die Spalte „Verbindungen“ voraus.

## Prüfung
- `npm run pruefen` bestanden.
- Admin → Freigaben: Bei einem Modul „Team“ abwählen. Eine Person mit der
  Rolle Team sieht das Modul nach dem Neuladen nicht mehr; ein Aufruf seiner
  API antwortet mit 403.
- „Voreinstellung“ stellt den Stand aus dem Manifest wieder her.
