---
name: modul-teilen
description: Exportiert ein Modul als Beschreibung (kein Code), damit ein anderes Unternehmen es auf seiner eigenen Plattform nachbauen kann - was es kann, wofür, welche Daten, welche Bedienung, ohne interne Daten. Aufrufen mit /modul-teilen [id], auch für "Modul weitergeben", "Modul beschreiben für andere".
---

# Modul teilen

Module werden nicht installiert, sondern nachgebaut. Fremder Code in der
eigenen Plattform widerspricht der Idee, und jedes Unternehmen hat eigene
Besonderheiten. Geteilt wird deshalb eine **Beschreibung**, mit der ein
anderes Unternehmen das Modul mit `/neues-modul` für sich baut.

## Ablauf

1. Modul klären und vollständig lesen (`modul.ts`, `HISTORIE.md`, `web/`,
   `api/`, `api/daten.prisma`).
2. Fragen, für wen die Beschreibung ist (anderes Unternehmen, Dienstleister,
   eigene zweite Instanz), und ob etwas weggelassen werden soll.
3. Beschreibung schreiben nach dem Aufbau unten. **Keine internen Daten:**
   keine Namen von Personen, Kunden oder Lieferanten, keine Adressen, keine
   Preise, keine Zugangsdaten, keine Inhalte aus der Datenbank, keine
   Interna aus `docs/plattform.md` oder `gestaltung/unternehmen.md`. Beispiele
   neutral formulieren.
4. Der Person zeigen und bestätigen lassen. Sie entscheidet, was rausgeht.
5. Ablegen unter `geteilt/<id>.md`. Weitergeben macht die Person selbst.

## Aufbau der Beschreibung

```markdown
# <Name des Moduls>

Nachbau-Beschreibung für Digitalmacher-OS. Mit `/neues-modul` und dieser
Datei als Material lässt sich das Modul auf der eigenen Plattform bauen.

## Wofür
Problem und Nutzen in zwei, drei Sätzen.

## Wer es benutzt
Rollen und was sie jeweils tun.

## Seiten und Bedienung
Je Seite: was man sieht, was man tun kann.

## Daten
Je Tabelle: Felder mit Bedeutung und Typ, Bezüge.

## Einstellungen
Was im Admin-Reiter einstellbar ist.

## Aus den Einstellungen der Plattform
Welche Einstellungen (Name, Ansprache, Farben …) genutzt werden und wofür.

## Erfahrungen
Was sich im Einsatz bewährt hat, was man anders machen würde,
worauf man achten sollte (z. B. Mitbestimmung, Löschfristen).

## Bewusst nicht enthalten
Was das Modul nicht kann.
```
