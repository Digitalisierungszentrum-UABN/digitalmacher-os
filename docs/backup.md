# Backup und Restore-Test

**Harte Regel:** Die Plattform ist erst fertig, wenn ein Backup von
**Datenbank und hochgeladenen Dateien** gelaufen ist, das Ziel **außer Haus**
liegt, bei Fehlern eine **Meldung** kommt und ein **Restore-Test** mit Datum
in `docs/plattform.md` steht (Pflichtpunkte L5 bis L7).

Ein Backup, das nie zurückgespielt wurde, ist eine Hoffnung, kein Backup.

## Was gesichert wird

| Was | Wo es liegt | Warum |
|---|---|---|
| Datenbank | PostgreSQL in Coolify | alle Daten von Kern und Modulen |
| Hochgeladene Dateien | Volume der API (`/data/dateien`) | Logos und Dateien aus Modulen |
| Coolify | `/data/coolify` (mit `APP_KEY` in `source/.env`, SSH-Schlüssel, Proxy) und ein Dump der Datenbank von Coolify | damit Coolify nach einem Totalausfall samt Einstellungen zurückkommt. Ohne `APP_KEY` sind die Geheimnisse in der Datenbank von Coolify nicht lesbar |
| Umgebungsvariablen | in Coolify | stecken im Backup von Coolify; die wichtigen gehören trotzdem in den Passwort-Manager |

Code und Migrationen liegen in GitHub und brauchen kein Server-Backup.

## Ziel

- **Außer Haus:** nicht auf demselben Server, beim Server im Haus nicht im
  selben Gebäude (Brand, Verschlüsselungstrojaner).
- In Deutschland oder der EU, mit Vertrag zur Auftragsverarbeitung.
- Verschlüsselt. Den Schlüssel bzw. die Passphrase im Passwort-Manager des
  Unternehmens ablegen, nicht nur auf dem Server.

## So ist es eingerichtet

`npm run einrichten:backup -- einrichten` richtet alles ein, Claude führt
es in `/plattform-einrichten` aus. Grundlage ist der Baustein „backup“ des
server-starter (borgmatic):

| Was | Wie |
|---|---|
| Ziel | Hetzner Storage Box (Name `backup-<kurzname>`, ältere Installationen `backup-plattform`), Zugriff nur mit einem eigenen Schlüssel des Servers |
| Datenbank | vor jedem Backup `pg_dump` aus dem Container der Datenbank in Coolify |
| Dateien | das Volume `<kurzname>-dateien`, dazu `/etc` und `/opt/stacks` |
| Verschlüsselung | Passphrase `BACKUP_PASSPHRASE`, liegt in den Zugängen und **muss im Passwort-Manager liegen** |
| Zeitpunkt | täglich um 0.30 Uhr, vor den automatischen Updates |
| Aufbewahrung | 7 tägliche, 4 wöchentliche, 6 monatliche Sicherungen |
| Meldung bei Fehlern | über ntfy (`notify_url` des server-starter) |
| Meldung bei Ausbleiben | optional über healthchecks.io |

Weitere Befehle:

- `npm run einrichten:backup -- sichern --server <ip>`: Backup sofort
- `npm run einrichten:backup -- restore-test --server <ip>`: Restore-Test

Für die Datenbank gäbe es auch die geplanten Backups von Coolify selbst
(auf S3-kompatiblen Speicher). Die Vorlage nutzt sie nicht, damit ein
Werkzeug alles sichert und ein Restore-Test alles prüft.

## Restore-Test

Ziel ist, festzustellen, dass sich die Daten zurückholen lassen.
`npm run einrichten:backup -- restore-test` erledigt die Punkte 1, 2 und 4
automatisch: Es holt das neueste Archiv zurück (Playbook des
server-starter), spielt den Dump in eine frische Test-Datenbank in einem
eigenen Container ein, zählt Tabellen und Personen und räumt danach auf.
Punkt 3 einmal mit der Person prüfen. Das Ergebnis muss sein:

1. Das neueste Backup lässt sich öffnen (Passphrase aus dem Passwort-Manager,
   nicht vom Server).
2. Der Datenbank-Dump lässt sich in eine **leere Testdatenbank** einspielen
   (nie in die laufende). Eine Abfrage zeigt plausible Zahlen, z. B.
   `SELECT count(*) FROM nutzer;`.
3. Eine hochgeladene Datei (z. B. das Logo unter `kern/`) lässt sich
   zurückholen und öffnen.
4. Testdatenbank wieder löschen.
5. In `docs/plattform.md` unter „Dienste“ das Datum des Restore-Tests
   eintragen, Commit.

Wiederholen: mindestens alle drei Monate und nach jeder größeren Änderung
am Backup. `/plattform-check` erinnert daran.

## Meldung bei Fehlern

Ein Backup, das still ausfällt, merkt niemand.

- **Fehlschlag (Pflicht, L7):** Der server-starter meldet über ntfy. Eine
  Testmeldung einmal auslösen und bestätigen, dass sie ankommt.
- **Ausbleiben (empfohlen):** Läuft das Backup gar nicht mehr (Server aus,
  Dienst kaputt), meldet sich niemand. Dafür ein Check bei healthchecks.io
  (kostenlos, eigenes Konto): täglich, Kulanz 2 Stunden. Die Ping-Adresse
  bekommt `einrichten:backup` mit `--healthcheck <url>`.
