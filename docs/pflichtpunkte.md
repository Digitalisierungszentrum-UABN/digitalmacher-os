# Pflichtpunkte

Zwischen den Schritten prüft Claude den Stand nach einer Ampel. Der Stand
jedes Punkts steht in `docs/plattform.md`.

| Farbe | Bedeutung |
|---|---|
| **Rot** | Pflicht. Ohne das geht es nicht weiter. |
| **Gelb** | Empfohlen. Überspringen geht, das Risiko wird ausdrücklich bestätigt und mit Datum in `docs/plattform.md` notiert. |
| **Grün** | Erledigt oder nicht nötig. |

> **Stand:** erste Fassung. Die Liste wird mit den Erfahrungen aus den
> Installationen ergänzt. Jeder Punkt nennt, wie
> er geprüft wird. Eine Prüfung stellt das Ergebnis fest, nicht den Weg.

## Vor Schritt 1: Planen

| Nr. | Punkt | Farbe | Wie prüfen |
|---|---|---|---|
| P1 | Haftungsausschluss in der aktuellen Version bestätigt | rot | Eintrag mit Version, Datum und Name in `docs/plattform.md` |
| P2 | Eigenes Repo ist **privat** | rot | `gh repo view --json visibility` meldet `PRIVATE` |
| P3 | Arbeitsrechner vollständig | rot | `scripts/pruefe-rechner` meldet nichts Fehlendes |

## Vor Schritt 2: Server

| Nr. | Punkt | Farbe | Wie prüfen |
|---|---|---|---|
| K1 | Server, Domain und Mailversand laufen auf das Unternehmen | rot | Angabe der Person, Eintrag unter „Konten“ |
| K2 | Zugangsdaten liegen in einem Passwort-Manager des Unternehmens, nicht in Dateien oder Chats | rot | Angabe der Person |
| K3 | Zweite Person kennt den Ablageort der Zugänge (Vertretung) | gelb | Angabe der Person |
| K4 | Server im Haus: Zugang von außen nur per VPN, keine Portfreigabe | rot | Angabe der Person mit Router-Verantwortlichen, Prüfung von außen in Schritt 2 |
| K5 | Vertrag zur Auftragsverarbeitung mit dem Anbieter des Servers abgeschlossen (bei Hetzner im Kundenkonto, er kommt nicht von selbst zustande). Server im Haus: nicht nötig | rot | Angabe der Person mit Datum |

## Nach Schritt 2: Server abgesichert

Diese Punkte prüft das Audit des server-starter (`playbooks/audit.yml`).
Claude liest das Ergebnis und trägt es ein.

| Nr. | Punkt | Farbe | Wie prüfen |
|---|---|---|---|
| S1 | Anmeldung am Server nur per SSH-Schlüssel | rot | Audit, dazu von außen: Passwort-Login scheitert |
| S2 | Kein Login als root | rot | Audit, dazu von außen: `ssh root@<server>` scheitert |
| S3 | Firewall aktiv, nur SSH, 80 und 443 offen (Server im Haus: nur über VPN) | rot | Audit, dazu von außen: ein nicht freigegebener Port ist zu |
| S4 | Sperre nach wiederholten Fehl-Logins aktiv (fail2ban oder CrowdSec) | rot | Audit |
| S5 | Automatische Sicherheitsupdates aktiv | rot | Audit |
| S6 | Notfallzugang eingerichtet und einmal ausprobiert (Konsole des Anbieters oder Notfall-User) | gelb | Angabe der Person mit Datum |

## Nach Schritt 3: Plattform läuft

| Nr. | Punkt | Farbe | Wie prüfen |
|---|---|---|---|
| L1 | Plattform nur per HTTPS erreichbar, Zertifikat gültig | rot | `curl -sI http://<adresse>` leitet auf HTTPS um, `https://` antwortet ohne Zertifikatsfehler |
| L2 | Healthcheck grün | rot | `https://<adresse>/api/health` antwortet mit `ok` |
| L3 | Coolify-Oberfläche nur per HTTPS unter eigener Domain | rot | Aufruf per HTTPS, Port 8000 von außen zu |
| L4 | Erster Admin kann sich anmelden, Mailversand funktioniert | rot | Person meldet sich per Code an |
| L5 | Backup von Datenbank **und** hochgeladenen Dateien läuft, Ziel außer Haus | rot | Backup-Protokoll zeigt einen erfolgreichen Lauf mit Datum |
| L6 | Restore-Test gemacht | rot | Datum des letzten Restore-Tests in `docs/plattform.md` |
| L7 | Meldung bei fehlgeschlagenem Backup kommt an | rot | Testmeldung ist angekommen |
| L8 | Zweiter Admin als Vertretung | gelb | Liste der Nutzenden im Admin |
| L9 | Zugang geregelt (Firmen-Domain oder Einladung), offene Registrierung aus | rot | Einstellung im Admin, Anmeldeversuch mit fremder Adresse scheitert |
| L10 | API ohne öffentliche Domain, nur der Web-Dienst spricht mit ihr | rot | Coolify: bei der API keine Domain eingetragen |
| L11 | GitHub meldet Sicherheitslücken in Paketen (Dependabot alerts an) | gelb | `gh api repos/<repo>/vulnerability-alerts` antwortet ohne Fehler |

## Nach Schritt 4: Rahmen und Gestaltung

| Nr. | Punkt | Farbe | Wie prüfen |
|---|---|---|---|
| U1 | Name, Logo und Farben gesetzt, Unternehmen und Styleguide beschrieben | gelb | `gestaltung/plattform.json` bzw. Admin → Plattform, `gestaltung/unternehmen.md`, `gestaltung/styleguide.md` |
| U2 | Ansprache festgelegt (du oder Sie) | rot | `gestaltung/unternehmen.md` und Admin → Plattform |
| U3 | Impressum und Datenschutzerklärung verlinkt | rot | Admin → Plattform, Links im Fuß der Plattform |
| U4 | Checkliste Datenschutz durchgesehen (`docs/datenschutz-checkliste.md`) | gelb | Datum in `docs/plattform.md` |

## Für jedes Modul

| Nr. | Punkt | Farbe | Wie prüfen |
|---|---|---|---|
| M1 | `npm run pruefen` ohne Fehler | rot | Ausgabe |
| M2 | Freigaben bewusst gesetzt (welche Rollen dürfen das Modul benutzen) | rot | Manifest `standardRollen` |
| M3 | Neue Daten sind im Backup enthalten | rot | Tabellen liegen in der gemeinsamen Datenbank, Dateien unter `/data/dateien` |
| M4 | Werkzeug erfasst Arbeit von Beschäftigten: Mitbestimmung geklärt | gelb | Angabe der Person, Hinweis in `docs/datenschutz-checkliste.md` |
| M5 | Person hat das Modul selbst ausprobiert, bevor es fürs Team freigegeben wird | rot | Angabe der Person |
