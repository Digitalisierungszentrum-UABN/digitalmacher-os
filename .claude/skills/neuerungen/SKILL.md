---
name: neuerungen
description: Liest neue Beschreibungen von Verbesserungen und Sicherheitshinweisen aus der Vorlage Digitalmacher-OS, gleicht sie mit dem Stand in docs/plattform.md ab (umgesetzt, abgelehnt, offen), empfiehlt, setzt nach Bestätigung um und prüft das Ergebnis. Fragt bei geändertem Haftungsausschluss die Bestätigung erneut ab. Aufrufen mit /neuerungen, auch für "gibt es was Neues", "Updates", "Sicherheitshinweise prüfen".
---

# Neuerungen

Es gibt keine einspielbaren Updates. Verbesserungen und Sicherheitshinweise
kommen als Beschreibungen (Aufbau: `neuerungen/README.md`). Jede Plattform
hat sich anders entwickelt, deshalb setzt du sie passend zum Stand dieser
Plattform um und prüfst das Ergebnis, nicht den Weg.

## 1. Beschreibungen holen

1. Quelle aus `docs/plattform.md` lesen (Abschnitt „Herkunft“, „Quelle für
   Neuerungen“).
2. Liste der Beschreibungen im Ordner `neuerungen/` der Quelle abrufen, z. B.
   `gh api repos/<besitzer>/<repo>/contents/neuerungen`. Ist die Quelle
   nicht erreichbar, das sagen und abbrechen. Nichts vermuten.
3. Mit dem Abschnitt „Neuerungen“ in `docs/plattform.md` abgleichen: welche
   sind neu, welche offen, welche schon erledigt oder abgelehnt?
4. `docs/haftungsausschluss.md` der Quelle mit der bestätigten Version
   vergleichen. Ist sie neuer: Wortlaut zeigen, Änderungen nennen und die
   Bestätigung erneut einholen (Pflichtpunkt P1). Eintragen in
   `docs/plattform.md`, lokale `docs/haftungsausschluss.md` aktualisieren.

## 2. Bewerten und empfehlen

Neue Beschreibungen vollständig lesen. Sicherheitshinweise zuerst, dann nach
Dringlichkeit. Je Beschreibung in Alltagssprache:

- worum es geht und warum
- ob es für diese Plattform zutrifft (Abschnitt „Für wen sinnvoll“ mit
  `docs/plattform.md` und dem Code abgleichen)
- Empfehlung: umsetzen, später, nicht nötig, mit Begründung
- was sich ändern würde (Kern, Module, Betrieb) und ob gesperrte Module
  betroffen sind

Die Person entscheidet je Beschreibung. Abgelehnte mit Begründung
eintragen; sie werden nicht wieder vorgeschlagen.

## 3. Umsetzen

Für jede bestätigte Beschreibung einzeln:

1. Plan zeigen: welche Dateien sich ändern. Änderungen am Kern sind hier
   ausdrücklich erlaubt, aber nur im beschriebenen Umfang.
2. Betrifft es ein gesperrtes Modul: nur bei Sicherheitshinweisen ohne
   Entsperren, sonst über `/modul-entsperren`.
3. Umsetzen, `npm run pruefen`.
4. **Prüfung aus der Beschreibung ausführen.** Erst wenn sie das Ergebnis
   bestätigt, gilt die Neuerung als umgesetzt. Manche Prüfungen gehen erst
   nach dem Ausrollen; dann Commit, Push nach Bestätigung, prüfen.
5. In `docs/plattform.md` eintragen: Neuerung, Datum, Stand, bei Kern-
   änderungen ein Satz unter „Entscheidungen“. Commit:
   „Neuerung <id> umgesetzt“.

## 4. Sicherheitshinweise

Sicherheitshinweise, die nicht sofort umgesetzt werden, stehen in
`docs/plattform.md` unter „Sicherheitshinweise“. Claude nennt sie in jeder
Sitzung, bis sie erledigt sind. Sie richten sich an die Person, die die
Plattform betreut. Im Admin unter „Sicherheit“ sind sie ebenfalls sichtbar.
