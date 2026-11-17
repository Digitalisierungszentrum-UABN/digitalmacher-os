---
id: 2026-11-17-verbindungen-ausgebaut
titel: Verbindungen zwischen Modulen ausgebaut
art: verbesserung
dringlichkeit: normal
betrifft: kern
---

## Worum es geht
Module arbeiten jetzt auf genau zwei Wegen zusammen, beide über den Kern:

- **Schnittstellen** (`bietetAn`, `nutzt`): Ein Modul fragt ein anderes oder
  lässt es etwas tun. Im Manifest stehen sie jetzt mit Beschreibung,
  Eingabe und Antwort. Lesen läuft genauso, z. B. `fahrzeug.liste`. Das
  frühere `stelltBereit` mit `<id>.oeffentlich.ts` ist veraltet.
- **Ereignisse** (`meldet`, `hoert`): Ein Modul sagt Bescheid, dass etwas
  passiert ist, andere reagieren. Das Modul Aufgaben meldet
  `aufgabe.erledigt`.

Dazu kommen:
- **Aufrufe ohne angemeldete Person** (`aufrufenOhnePerson`), nur bei
  Schnittstellen mit `ohnePerson: true`, und ein **Zeitplan** im Kern
  (`zeitplan.taeglich`), z. B. für „jeden Morgen Fristen prüfen“.
- **Übersicht** `docs/schnittstellen.md`, die `npm run pruefen` aus
  Manifesten und Tabellen der Module erzeugt, mit „Daten der Module“.
  Claude liest sie vor jedem neuen Modul und vor jedem Ausbau.
- **Doppelt gepflegt?** `npm run pruefen` gibt einen Hinweis, wenn zwei
  Module offenbar dasselbe pflegen. `/plattform-check` bespricht das und
  sucht nach naheliegenden, fehlenden Verbindungen. Bewusst getrennte Paare
  stehen in `docs/verbindungen-geprueft.json`.
- **Schutz vor stillen Brüchen:** `npm run pruefen` vergleicht mit dem
  letzten Stand `docs/schnittstellen.json` und stoppt, wenn eine genutzte
  Schnittstelle oder ein gehörtes Ereignis inkompatibel geändert wurde.

## Warum
Ohne Beschreibung musste Claude bei jedem neuen Modul im Code der anderen
suchen, was eine Schnittstelle erwartet. Ohne Aufruf ohne Person und ohne
Zeitplan ließen sich viele naheliegende Verbindungen nicht bauen, etwa
Aufgaben aus Fristen. Ohne Ereignisse erfuhr ein Modul nie, dass seine
Aufgabe erledigt ist. Und eine still geänderte Schnittstelle hätte andere
Module kaputt gemacht, ohne dass es jemand merkt.

## Für wen sinnvoll
Für alle Plattformen mit mehr als einem Modul. Pflicht, sobald ein Modul
`bietetAn` nutzt: Die alte Form (nur Namen) meldet `npm run pruefen` als
Fehler.

## Umsetzung
Aus der Vorlage übernehmen:
- `kern/vertrag/index.d.ts` (Typen `Schnittstelle`, `Ereignis`, `Feld`,
  Felder `meldet`, `hoert`, `stelltBereit` optional)
- `kern/api/src/schnittstellen/` (Schnittstellen, Ereignisse, Zeitplan),
  Einträge in `kern.module.ts` und `oeffentlich.ts`
- `kern/web/src/admin/freigaben.tsx` (Spalte Verbindungen)
- `scripts/pruefen.mjs` und `scripts/lib/schnittstellen.mjs`
- Modulvertrag (Abschnitt „Verbindungen zwischen Modulen“), `CLAUDE.md`
  (Abgleich auch beim Ausbau), Skills `/neues-modul`, `/modul-pruefen` und
  `/plattform-check` (Abschnitt Verbindungen), `module/_vorlage/modul.ts`
- Modul Aufgaben: Manifest mit Beschreibung, `meldet`, Feld
  `herkunftModul` mit Migration, Ereignis beim Erledigen

Eigene Module umstellen: `bietetAn` von Namen auf Beschreibungen
umschreiben (Felder aus dem `pruefen()`-Schema des Handlers ablesen).
Handler bekommen `person` jetzt als `AngemeldetePerson | null`. Module mit
`stelltBereit` bieten ihre Objekte stattdessen als Schnittstelle zum Lesen
an; nutzende Module stellen auf `schnittstellen.aufrufen()` um.
Gesperrte Module dafür über `/modul-entsperren`. Danach `npm run pruefen`,
`docs/schnittstellen.*` mit committen. Web und API gemeinsam ausrollen.

## Prüfung
- `npm run pruefen` bestanden, `docs/schnittstellen.md` listet
  `aufgabe.anlegen` und `aufgabe.erledigt`.
- Admin → Freigaben, Spalte Verbindungen: Aufgaben „bietet
  aufgabe.anlegen“ und „meldet aufgabe.erledigt“.
- Eine Aufgabe als erledigt markieren: keine Fehlermeldung im Log der API.
