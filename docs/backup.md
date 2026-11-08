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
| Umgebungsvariablen | in Coolify | gehören in den Passwort-Manager, nicht ins Backup |

Code und Migrationen liegen in GitHub und brauchen kein Server-Backup.

## Ziel

- **Außer Haus:** nicht auf demselben Server, beim Server im Haus nicht im
  selben Gebäude (Brand, Verschlüsselungstrojaner).
- In Deutschland oder der EU, mit Vertrag zur Auftragsverarbeitung.
- Verschlüsselt. Den Schlüssel bzw. die Passphrase im Passwort-Manager des
  Unternehmens ablegen, nicht nur auf dem Server.

## Weg festlegen

Für das Backup gibt es zwei Wege. Welcher passt, klärt `/plattform-einrichten`
mit der Person und hält ihn unter „Entscheidungen“ in `docs/plattform.md`
fest. Bei beiden gilt: Claude schlägt Befehle und Einstellungen in der
aktuellen Doku nach (server-starter, Coolify), nicht aus dem Gedächtnis.

| Weg | Datenbank | Dateien | Gut, wenn |
|---|---|---|---|
| **A: server-starter** | Dump der Datenbank vor jedem Backup, mit dem Baustein Backup des server-starter (borgmatic) | Verzeichnis des Volumes mit im Backup | der server-starter ohnehin das Backup des Servers macht. Ein Werkzeug, ein Restore-Test-Ablauf, Meldung bei Fehler und Ausbleiben |
| **B: Coolify plus server-starter** | geplante Backups der Datenbank in Coolify auf einen S3-kompatiblen Speicher | Verzeichnis des Volumes im Backup des server-starter | die Datenbank-Sicherung in der Oberfläche von Coolify sichtbar sein soll |

**Empfehlung für Einsteiger: Weg A**, weil ein Werkzeug für alles weniger
Stellen hat, an denen etwas schiefgehen kann, und der server-starter einen
Restore-Test mitbringt.

## Restore-Test

Ziel ist, festzustellen, dass sich die Daten zurückholen lassen. Wie, hängt
vom Weg ab. Das Ergebnis muss immer dasselbe sein:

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

Ein Backup, das still ausfällt, merkt niemand. Es muss eine Meldung kommen,
wenn ein Backup fehlschlägt **oder ausbleibt** (der server-starter kann
beides). Eine Testmeldung einmal auslösen und bestätigen, dass sie ankommt
(Pflichtpunkt L7).
