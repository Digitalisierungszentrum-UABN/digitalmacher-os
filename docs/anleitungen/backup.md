# Backup einrichten

Claude richtet jetzt das Backup ein. Du musst dabei nur eines tun: die
**Passphrase** sicher ablegen.

## Was passiert

| | |
|---|---|
| **Was gesichert wird** | die Datenbank (alle Daten der Plattform), hochgeladene Dateien und Coolify mit seinen Einstellungen |
| **Wohin** | in einen eigenen Speicher bei Hetzner (Storage Box), getrennt vom Server |
| **Wann** | jede Nacht um 0.30 Uhr |
| **Wie lange** | 7 Tage täglich, 4 Wochen wöchentlich, 6 Monate monatlich |
| **Verschlüsselt** | ja, mit deiner Passphrase |

**In zwei Teilen:** Jetzt, gleich nach Coolify, richtet Claude das Backup
ein und sichert schon Coolify selbst. Die Plattform gibt es noch nicht.
Sobald sie das erste Mal ausgerollt ist, nimmt Claude ihre Datenbank und
Dateien automatisch dazu. Dafür musst du nichts mehr tun.

Danach macht Claude einen **Restore-Test**: Die Daten werden aus dem Backup
zurückgeholt und in eine Test-Datenbank eingespielt. So ist sicher, dass
das Backup im Ernstfall funktioniert.

## Das Wichtigste: die Passphrase

Ohne die Passphrase lässt sich das Backup **nicht** öffnen. Liegt sie nur
auf dem Server und der Server ist weg, ist auch das Backup wertlos.

1. Im Assistenten bei `BACKUP_PASSPHRASE` auf **in Zwischenablage
   kopieren** klicken.
2. Im Passwort-Manager einen Eintrag anlegen, z. B. „Backup-Passphrase
   Plattform“, und einfügen.
3. Claude im Chat bestätigen: „Passphrase liegt im Passwort-Manager.“

## Optional: Warnung, wenn das Backup ausbleibt

Schlägt ein Backup fehl, kommt eine Meldung per ntfy. Läuft es aber gar
nicht mehr (z. B. weil der Server aus ist), meldet sich niemand. Dafür gibt
es **healthchecks.io** (kostenlos):

1. Auf healthchecks.io ein Konto anlegen.
2. **Add Check**: Zeitraum 1 Tag, Kulanz (Grace) 2 Stunden.
3. Die **Ping-Adresse** kopieren (beginnt mit `https://hc-ping.com/`) und
   Claude im Chat geben. Sie ist kein Geheimnis.
4. Unter **Integrations** einstellen, wie du benachrichtigt wirst (Mail
   oder ntfy).

## Gut zu wissen

- Mindestens alle drei Monate wiederholt Claude den Restore-Test, wenn du
  `/plattform-check` aufrufst.
- Eine **Zwei-Personen-Regel** lohnt sich: Eine zweite Person sollte wissen,
  wo die Passphrase im Passwort-Manager liegt.
