---
id: 2026-11-17-login-haertung
titel: Login gehärtet - Fehlversuche, Abmelden, Bremse je Adresse
art: sicherheit
dringlichkeit: hoch
betrifft: kern
---

## Worum es geht
Drei Lücken im Login des Kerns, gefunden bei einer automatischen
Sicherheitsprüfung:
1. **Fehlversuche nicht atomar gezählt:** Der Code wurde erst verglichen,
   dann der Zähler erhöht. Viele gleichzeitige Anfragen kamen alle durch
   die Grenze von fünf Versuchen.
2. **Abmelden nur im Browser:** Abmelden löschte nur das Cookie. Ein
   kopiertes Sitzungstoken blieb bis zu 30 Tage gültig.
3. **Bremse vertraut fälschbarer Kopfzeile:** Der Web-Dienst nahm den ersten
   Eintrag aus `X-Forwarded-For`, den jeder Besucher selbst setzen kann.
   So ließ sich die Bremse je Adresse umgehen.

## Warum
Zusammen erleichtern die drei Lücken das Erraten von Anmeldecodes und
verlängern die Wirkung eines gestohlenen Cookies.

## Für wen sinnvoll
Für alle Plattformen. Sofort umsetzen.

## Umsetzung
- `kern/api/src/anmeldung/anmeldung.service.ts`: Vor dem Vergleich des Codes
  den Versuch mit `updateMany` und Bedingung `fehlversuche < 5` verbuchen;
  ist nichts verbucht, abweisen. Neue Methode `sitzungenBeenden`, die
  `sitzungVersion` erhöht.
- `kern/api/src/anmeldung/anmeldung.controller.ts`: `abmelden` liest die
  Sitzung und ruft `sitzungenBeenden` auf, dann wird das Cookie gelöscht.
  Folge: Abmelden beendet die Sitzungen auf allen Geräten.
- `kern/web/server.mjs`: `besucherIp` nimmt den **letzten** Eintrag aus
  `X-Forwarded-For` (von Traefik angehängt), nicht den ersten.
Am einfachsten die drei Dateien aus der Vorlage vergleichen und übernehmen.
Danach Web und API gemeinsam ausrollen.

## Prüfung
- `npm run pruefen` bestanden.
- Nach dem Ausrollen: Anmelden, Cookie-Wert notieren (Entwicklerwerkzeuge),
  abmelden. Ein Aufruf von `/api/anmeldung/ich` mit dem alten Cookie
  antwortet mit 401.
- Im Code: `besucherIp` in `kern/web/server.mjs` nutzt `at(-1)`.
