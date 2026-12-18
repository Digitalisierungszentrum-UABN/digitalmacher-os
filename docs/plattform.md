# Unsere Plattform

> **Noch nicht ausgefüllt.** In Claude Code `/plattform-einrichten`
> ausführen. Der Skill fragt die Punkte ab und füllt diese Datei.

Diese Datei ist das Gedächtnis eurer Installation. Menschen und Claude lesen
sie zuerst, bevor sie etwas ändern, und schreiben sie nach jeder Änderung
fort. **Keine Geheimnisse hier eintragen** (keine Passwörter, Schlüssel,
Tokens). Nur, wo sie liegen (z. B. „Passwort-Manager, Eintrag Coolify“).

## Steckbrief

| | |
|---|---|
| Unternehmen | |
| Ansprechperson für die Plattform | |
| Vertretung | |
| Wo läuft die Plattform | Mietserver / Server im Haus |
| Adresse der Plattform | `https://plattform.<eure-domain>` |
| Adresse von Coolify | |
| Wer darf hinein | alle mit Adresse der Firmen-Domain / nur auf Einladung |
| Nachvollziehbarkeit von Änderungen | alle Daten / nur Admin-Einstellungen / keine |
| Mailversand (SMTP) | Anbieter, Absenderadresse |

## Vision

Im ersten Schritt der Einrichtung festgelegt, nur das Minimum. Name und Zweck
gehen in die Einstellungen der Plattform (`gestaltung/plattform.json`,
später Admin → Plattform).

| | |
|---|---|
| Name der Plattform | |
| Kurzname (technisch) | |
| Wofür ist sie da (ein Satz) | |
| Wer nutzt sie | |
| Ansprache | du / Sie |
| Erste Ideen für Module | |

## Haftungsausschluss

| Version | Bestätigt am | Von |
|---|---|---|
| | | |

## Herkunft

| | |
|---|---|
| Vorlage | Digitalmacher-OS |
| Stand der Vorlage beim Anlegen | |
| Quelle für Neuerungen | `https://github.com/Digitalisierungszentrum-UABN/digitalmacher-os`, Ordner `neuerungen/` |

## Konten

Alle Konten laufen auf das Unternehmen, nicht auf eine Privatperson.

| Konto | Anbieter | Angelegt am | Zugang liegt bei |
|---|---|---|---|
| Server | | | |
| Domain / DNS | | | |
| GitHub | | | |
| Mailversand (SMTP) | | | |
| Backup-Ziel (außer Haus) | | | |
| KI-Abo für Claude Code | | | |

## Server

| Name | Anbieter / Standort | Betriebssystem | IP-Adresse | Admin-User | Stand server-starter |
|---|---|---|---|---|---|
| | | | | | |

Abgesichert mit dem server-starter, der auf dem Server selbst läuft
(`npm run einrichten:server-absichern`). Sein Inventar liegt auf dem
Server unter `/opt/server-starter/inventory/`. Er läuft im Coolify-Modus:
root darf sich nur aus dem Netz von Coolify per Schlüssel anmelden, von
außen gar nicht. Welche Version läuft, steht oben in der Spalte „Stand
server-starter“ und auf dem Server in `/opt/server-starter/.dmos-stand`.

## Pflichtpunkte

Ampel nach `docs/pflichtpunkte.md`. Rot = Pflicht, gelb = empfohlen,
grün = erledigt oder nicht nötig.

| Nr. | Punkt | Stand | Datum | Bemerkung |
|---|---|---|---|---|
| | | | | |

Übersprungene gelbe Punkte stehen mit Datum und bestätigtem Risiko unter
„Bewusst übersprungen“.

### Bewusst übersprungen

| Punkt | Datum | Risiko bestätigt von | Begründung |
|---|---|---|---|

## Dienste

| Dienst | Adresse | Daten im Backup | Letztes Backup | Letzter Restore-Test |
|---|---|---|---|---|
| Datenbank (PostgreSQL) | intern | | | |
| Hochgeladene Dateien | Volume `/data/dateien` | | | |
| API | `https://plattform.<eure-domain>/api` | – | – | – |
| Web | `https://plattform.<eure-domain>` | – | – | – |

Ein Dienst mit Daten gilt erst als fertig, wenn „Daten im Backup“ und
„Letzter Restore-Test“ ausgefüllt sind.

## Module

| Modul | Zweck | Stellt bereit | Gesperrt seit |
|---|---|---|---|

## Entscheidungen

Jede Entscheidung mit Datum und einem Satz Begründung. Die Begründung nennt
auch, was verworfen wurde („Mietserver statt Server im Haus, weil …“).

| Datum | Entscheidung | Begründung |
|---|---|---|

## Sicherheitshinweise

Offene Hinweise nennt Claude zu Beginn jeder Sitzung, bis sie erledigt sind.

| Hinweis | Seit | Stand |
|---|---|---|

## Neuerungen

| Neuerung | Gelesen am | Stand (umgesetzt / abgelehnt / offen) | Begründung |
|---|---|---|---|

## Offene Punkte

-
