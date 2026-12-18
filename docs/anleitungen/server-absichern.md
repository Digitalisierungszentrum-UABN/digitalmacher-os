# Server absichern

Claude legt deinen Server bei Hetzner an und sichert ihn ab. Dafür läuft
der server-starter auf dem Server, ein erprobtes Paket der Innolizer GmbH.
Du musst dabei nichts tun, es dauert einige Minuten.

## Was passiert

| Schutz | Was es bedeutet |
|---|---|
| Anmeldung nur per Schlüssel | Passwörter funktionieren für die Anmeldung nicht mehr. Erraten ist damit ausgeschlossen. |
| Eigener Admin-Zugang | Du meldest dich als Admin an. Für Änderungen braucht es zusätzlich das sudo-Passwort. |
| Firewall | Von außen sind nur SSH (22), HTTP (80) und HTTPS (443) erreichbar. |
| Sperre nach Fehlversuchen | Wer sich mehrfach falsch anmeldet, wird eine Zeit lang gesperrt (fail2ban). |
| Automatische Sicherheitsupdates | Bekannte Lücken im Betriebssystem werden jede Nacht geschlossen. Braucht ein Update einen Neustart, startet der Server um 3.30 Uhr von selbst neu. |
| Kernel-Härtung | Einstellungen, die typische Angriffe erschweren. |
| Firewall für Docker | Die Verwaltung von Coolify ist von außen zu. Während der Einrichtung kommt nur dein Arbeitsrechner heran. |
| Wöchentlicher Scan (Trivy) | Jeden Sonntag prüft der Server alle laufenden Programme auf bekannte Lücken. Neue Funde kommen als Meldung aufs Handy. |

Am Ende prüft Claude alles **von außen**, so wie ein Angreifer es sehen
würde.

## Notzugang ausprobieren

Falls du dich einmal aussperrst, kommst du über die Konsole bei Hetzner
trotzdem an den Server. Probier das einmal aus, solange alles läuft:

1. In der Hetzner Console dein Projekt und den Server öffnen.
2. In der Ansicht des Servers die **Konsole** öffnen. Findest du sie nicht,
   frag Claude, wo sie in der aktuellen Oberfläche liegt.
3. Es erscheint ein schwarzes Fenster mit einer Anmeldeaufforderung. Mehr
   musst du nicht tun. Fenster wieder schließen.

Sag Claude danach: „Konsole funktioniert.“

## Gut zu wissen

- **Neustarts:** Manche Updates brauchen einen Neustart. Das passiert nachts
  um 3.30 Uhr, nach dem Backup. Die Plattform ist dann wenige Minuten nicht
  erreichbar und startet von selbst wieder.
- **Meldung von Trivy:** Sie nennt ein Programm und eine Lücke. Gib sie
  Claude, am besten mit `/plattform-check`. Claude sagt dir, ob und wie
  ein Update nötig ist.
- **Meldungen:** Läuft etwas schief (z. B. das Backup), kommt eine Meldung
  aufs Handy, wenn du ntfy einrichtest. Siehe „Meldungen aufs Handy (ntfy)“.
