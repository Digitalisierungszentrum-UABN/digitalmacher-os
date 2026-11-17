---
id: 2026-11-17-server-nach-coolify
titel: Firewall für Docker, root nur von innen, Coolify im Backup
art: sicherheit
dringlichkeit: hoch
betrifft: server
---

## Worum es geht
Drei Lücken nach der Installation von Coolify werden geschlossen:
1. Docker veröffentlicht Ports an der Firewall des Servers (UFW) vorbei. Bei
   Coolify sind das 8000, 6001, 6002 und 8080.
2. root darf sich per Schlüssel von überall anmelden, obwohl nur Coolify aus
   seinem Container root braucht.
3. Coolify selbst (`/data/coolify` mit `APP_KEY`, Datenbank von Coolify) ist
   nicht im Backup.

## Warum
Bei Hetzner hält die Cloud-Firewall die Ports zu. Fehlt sie (anderer
Anbieter, Server im Haus, Firewall versehentlich entfernt), sind die
Dienste von Coolify offen erreichbar. Ohne Backup von Coolify muss es nach
einem Totalausfall von Hand neu eingerichtet werden.

## Für wen sinnvoll
Für alle Plattformen mit Coolify. Für Server ohne vorgelagerte Firewall
dringend.

## Umsetzung
- `npm run einrichten:server-absichern -- docker-firewall --server <ip>`:
  Rolle `docker_firewall` des server-starter, öffentlich nur 80 und 443.
- `npm run einrichten:server-absichern -- root-begrenzen --server <ip>`:
  `AllowUsers` mit root nur aus `10.0.0.0/8` und `127.0.0.1`, mit
  automatischem Zurücksetzen, falls der Login als Admin danach scheitert.
  Vorher an eine zweite offene SSH-Sitzung erinnern.
- `npm run einrichten:backup -- einrichten --server <ip>` erneut ausführen:
  sichert danach `/data/coolify` und einen Dump der Datenbank von Coolify.
Die Skripte aus dem aktuellen Stand der Vorlage übernehmen, falls sie fehlen.

## Prüfung
- Ausgabe von `docker-firewall`: „DOCKER-USER verwirft nicht freigegebene
  Verbindungen“, Ports 80 und 443 erreichbar, Plattform und Coolify über
  ihre Domains erreichbar.
- `npm run einrichten:coolify -- pruefen` meldet „Coolify erreicht den
  Server“.
- Restore-Test nennt den Dump `coolify-db-coolify.sql.gz`. Datum in
  `docs/plattform.md` eintragen.
