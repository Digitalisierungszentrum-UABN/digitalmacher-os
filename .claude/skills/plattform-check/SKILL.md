---
name: plattform-check
description: Prüft den Ist-Zustand der Plattform - läuft alles, sind Zertifikate gültig, ist das Backup frisch, ist der Restore-Test aktuell, sind Sicherheitshinweise oder Updates offen, stimmen die Pflichtpunkte noch, pflegen Module etwas doppelt oder fehlen naheliegende Verbindungen. Ändert nichts ohne Bestätigung. Aufrufen mit /plattform-check, auch für "läuft alles", "Bestandsprüfung", "ist die Plattform in Ordnung".
---

# Plattform-Check

Regelmäßige Bestandsprüfung, z. B. einmal im Monat. Du prüfst, berichtest
nach Ampel und schlägst vor. Du änderst nichts ohne Bestätigung.

Zuerst `docs/plattform.md` lesen. Ist die Plattform noch nicht eingerichtet,
auf `/plattform-einrichten` verweisen.

## Prüfungen

Von außen, ohne Zugangsdaten:

| Prüfung | Wie | Rot, wenn |
|---|---|---|
| Plattform erreichbar | `curl -s https://<adresse>/api/health` | keine Antwort `ok` |
| HTTPS erzwungen | `curl -sI http://<adresse>` | keine Umleitung auf HTTPS |
| Zertifikat | Ablaufdatum per `curl -vI https://<adresse>` bzw. `openssl s_client` | läuft in weniger als 14 Tagen ab |
| Coolify nur per HTTPS | Coolify-Adresse aus `docs/plattform.md` | direkt über Port erreichbar |

Aus `docs/plattform.md` und mit der Person:

| Prüfung | Rot, wenn | Gelb, wenn |
|---|---|---|
| Letztes Backup | älter als zwei Tage oder unbekannt | – |
| Letzter Restore-Test | nie gemacht | älter als drei Monate |
| Sicherheitshinweise | offene mit hoher Dringlichkeit | sonstige offene |
| Neuerungen | Sicherheitshinweise nicht gelesen | Verbesserungen nicht gelesen (`/neuerungen`) |
| Haftungsausschluss | bestätigte Version älter als die aktuelle in `docs/haftungsausschluss.md` | – |
| Admins | nur ein Admin | – |
| Server | Audit des server-starter zeigt Abweichungen | Audit älter als drei Monate |
| Updates von Coolify | – | Coolify meldet ein verfügbares Update |
| Pakete | GitHub meldet Sicherheitslücken in Abhängigkeiten (`gh api repos/<repo>/dependabot/alerts`, falls aktiviert) | veraltete Pakete mit Sicherheitsbezug |

Im Repo:

- `npm run pruefen`
- `git status`: nicht committete Änderungen?
- Gesperrte Module unverändert (meldet die Prüfung)

## Verbindungen zwischen Modulen

Ab zwei Modulen. Ziel: Nichts wird doppelt gepflegt, und Module, die
zusammengehören, arbeiten zusammen. Nur Vorschläge, Ampel höchstens gelb.

1. `docs/schnittstellen.md` lesen (Daten der Module, Schnittstellen,
   Ereignisse) und die Hinweise „Pflegen … dasselbe?“ aus `npm run pruefen`.
2. Selbst durchdenken, über die Hinweise hinaus:
   - **Doppelt gepflegt:** Führen zwei Module dieselben Dinge (Kunden,
     Kontakte, Fahrzeuge, Projekte)? Zwei Wege nennen: eines wird die
     Quelle und das andere liest über eine Schnittstelle, oder die Daten
     wandern in ein **zentrales Modul** (Stammdaten wie Kunden, Klammern wie
     Projekte), das beide nutzen. Bei mehr als zwei beteiligten Modulen oder
     absehbar weiteren das zentrale Modul empfehlen. Mitarbeitende gehören
     immer ins Team des Kerns.
   - **Fristen ohne Erinnerung:** Hat ein Modul Fälligkeiten, Abläufe oder
     Wiedervorlagen, und es gibt ein Modul Aufgaben? Dann Aufgaben anlegen,
     gegebenenfalls aus dem Zeitplan.
   - **Kein Rückweg:** Legt ein Modul Dinge in einem anderen an, erfährt
     aber nie, wenn sie erledigt sind? Dann auf das Ereignis hören.
   - **Ungenutztes:** Schnittstellen oder Ereignisse, die niemand nutzt,
     sind in Ordnung. Nur erwähnen, wenn ein Modul offensichtlich davon
     profitieren würde.
3. Je Vorschlag in Alltagssprache: was verbunden würde, was es spart, was
   der Umbau kostet, ob gesperrte Module betroffen sind
   (`/modul-entsperren`).
4. Die Person entscheidet je Vorschlag:
   - **Verbinden:** als eigene Aufgabe festhalten (offene Punkte in
     `docs/plattform.md`), umgesetzt wie ein Ausbau.
   - **Bewusst getrennt lassen:** in `docs/verbindungen-geprueft.json`
     eintragen, dann meldet die Prüfung das Paar nicht mehr:
     `[{ "module": ["angebote", "crm"], "grund": "…", "am": "2026-11-17" }]`
   - **Später:** offen lassen, beim nächsten Check wieder ansprechen.

## Bericht

Ampel je Bereich, dann die roten Punkte zuerst mit Vorschlag, was zu tun
ist. Fragen, was angegangen werden soll.

Ergebnis in `docs/plattform.md` eintragen: Datum des Checks unter
„Entscheidungen“ oder „Offene Punkte“, neue Sicherheitshinweise unter
„Sicherheitshinweise“. Commit vorschlagen.

Hinweise zum Professionalisieren (`docs/professionalisieren.md`) geben, wenn
es Anzeichen gibt: viele Module im Alltag, mehrere Personen bauen, Ausfälle
fallen erst spät auf.
