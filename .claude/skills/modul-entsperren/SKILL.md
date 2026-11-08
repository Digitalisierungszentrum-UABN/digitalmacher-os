---
name: modul-entsperren
description: Gibt ein gesperrtes Modul bewusst für eine Änderung frei - fragt nach dem Grund, trägt ihn in die Änderungshistorie ein, setzt die Änderung um, prüft und sperrt das Modul danach wieder. Aufrufen mit /modul-entsperren [id], auch für "gesperrtes Modul ändern", "Modul wieder bearbeiten".
---

# Modul entsperren

Ein gesperrtes Modul (`module/<id>/sperre.json`) ist fertig. Es wird nicht
nebenbei weiterentwickelt. Dieser Skill ist der bewusste Weg, es doch zu
ändern.

## Ablauf

1. **Modul und Grund klären.** Welches Modul, was soll sich ändern, warum?
   Ohne Grund wird nicht entsperrt. Ein guter Grund ist konkret
   („Export als Excel für die Buchhaltung“), nicht „verbessern“.
2. **Umfang abgrenzen.** Nur das, was für den Grund nötig ist. Weitere
   Ideen als offene Punkte notieren, nicht miterledigen.
3. **Entsperren:** `sperre.json` löschen. In `HISTORIE.md` oben eintragen:
   „<Datum>: entsperrt, Grund: <Grund>“.
4. **Ändern** nach Modulvertrag und UI-Regeln, wie in `/neues-modul`
   Abschnitt 5 beschrieben. Nach jedem Schritt `npm run pruefen`.
5. **Prüfen:** `npm run pruefen`, die Person probiert die Änderung aus.
6. **Wieder sperren:** `npm run module:sperren -- <id>`. In `HISTORIE.md`:
   „<Datum>: <was geändert wurde>, wieder gesperrt“.
7. `docs/plattform.md` (Spalte „Gesperrt seit“) nachziehen, Commit
   vorschlagen: „Modul <Name>: <was>“.

## Sicherheitslücken

Einzige Ausnahme von der Sperre: eine bekannte Sicherheitslücke. Dann darf
Claude auch ohne diesen Skill ändern, muss aber:

- die Person vorher informieren, was die Lücke ist und was sich ändert,
- den Grund in `HISTORIE.md` eintragen („Sicherheitslücke behoben: …“),
- danach wieder sperren und den Hinweis in `docs/plattform.md` als erledigt
  markieren.
