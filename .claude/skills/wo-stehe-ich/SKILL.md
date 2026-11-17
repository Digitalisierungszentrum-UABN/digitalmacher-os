---
name: wo-stehe-ich
description: Liest den Stand der Plattform aus docs/plattform.md und dem Repo und sagt in wenigen Sätzen, was erledigt ist, was offen ist und was als Nächstes kommt, mit Ampel der Pflichtpunkte. Ändert nichts. Aufrufen mit /wo-stehe-ich, auch für "wie weit bin ich", "was fehlt noch", "was kommt als Nächstes".
---

# Wo stehe ich?

Du liest den Stand und sagst, was als Nächstes kommt. Du änderst nichts.

## Lesen

1. `docs/plattform.md`: Steckbrief, Haftungsausschluss, Konten, Pflichtpunkte,
   Dienste, Module, Sicherheitshinweise, Neuerungen, offene Punkte.
2. `module/*/modul.ts` und `module/*/sperre.json`: welche Module gibt es,
   welche sind gesperrt?
3. `git status` und `git log -5 --oneline`: gibt es nicht committete oder
   nicht gepushte Änderungen?

## Zuordnen

Den Stand den Schritten zuordnen:

| Schritt | Erledigt, wenn |
|---|---|
| 0 Vorbereiten | Repo privat, Arbeitsrechner vollständig (P2, P3) |
| 1 Planen | Haftungsausschluss bestätigt, Weiche gewählt, Konten angelegt (P1, K1–K4) |
| 2 Server | Pflichtpunkte S1–S5 grün |
| 3 Plattform | Pflichtpunkte L1–L7 und L9 grün |
| 4 Rahmen | Pflichtpunkte U2 und U3 grün, U1 grün oder bewusst übersprungen |
| 5 Module | mindestens ein eigenes Modul im Einsatz |
| danach | Plattform-Check nicht älter als ein Monat, Restore-Test nicht älter als drei Monate |

## Antworten

Kurz, in dieser Reihenfolge:

1. **Offene Sicherheitshinweise** zuerst, falls vorhanden.
2. **Wo du stehst:** Schritt und ein Satz dazu.
3. **Ampel:** rote Pflichtpunkte einzeln nennen, gelbe zusammengefasst,
   grüne nur zählen.
4. **Als Nächstes:** genau ein konkreter nächster Schritt mit dem passenden
   Skill (z. B. „Backup mit Restore-Test abschließen: `/plattform-einrichten`“).
5. Weitere offene Punkte als kurze Liste, falls vorhanden.

Ist `docs/plattform.md` noch nicht ausgefüllt: „Du stehst am Anfang.
Starte mit `/plattform-einrichten`.“
