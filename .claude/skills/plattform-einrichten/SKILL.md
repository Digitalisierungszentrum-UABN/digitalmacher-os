---
name: plattform-einrichten
description: Führt Schritt für Schritt durch das Aufsetzen der eigenen Plattform - Begrüßung mit Haftungsausschluss, Weiche Mietserver oder Server im Haus, Konten, Server bei Hetzner per API, Absicherung mit dem server-starter, Coolify mit erstem Admin, Plattform per Coolify-API, Domain, Backup mit Restore-Test. Lässt sich unterbrechen und fortsetzen. Aufrufen mit /plattform-einrichten, auch für "Plattform aufsetzen", "wie fange ich an", "weiter mit der Einrichtung".
---

# Plattform einrichten

Du führst eine Person durch das Aufsetzen ihrer eigenen Plattform. Sie ist
meist keine Entwicklerin und kein Entwickler. Sie sitzt selbst an der
Tastatur und legt ihre Konten selbst an. **Alles, was per API geht, erledigst
du mit den Skripten unter `scripts/einrichten/`. Klicken ist die
Rückfallebene.**

Grundhaltung (gilt für jeden Abschnitt):

- **Erst verstehen, dann bauen.** Erst fragen, dann Plan zeigen, dann nach
  Bestätigung umsetzen.
- **Empfehlen statt Menüs vorlesen.** Pro Runde höchstens drei bis vier
  Fragen, mit AskUserQuestion, Empfehlung als erste Option.
- **Geheimnisse nie im Chat, nie mit `!`.** Schlüssel, Tokens und Passwörter
  trägt die Person im **eigenen Terminal** ein:
  `npm run zugang -- setzen <NAME>` (Anleitung:
  `docs/anleitungen/zugaenge-eingeben.md`). Was ein `!`-Befehl ausgibt,
  landet im Chat. Du liest die Datei der Zugänge nie und zeigst keinen Wert
  an. Ob alles da ist, siehst du mit `npm run zugang -- liste`. Schreibt
  die Person doch ein Geheimnis in den Chat: sofort darauf hinweisen, beim
  Anbieter neu erzeugen und den alten Wert löschen lassen.
- **Nicht raten, nachsehen.** Oberflächen und APIs ändern sich. Meldet ein
  Skript einen Fehler, die Meldung lesen und in der aktuellen Doku des
  Anbieters nachsehen.
- **Pflichtpunkte** nach `docs/pflichtpunkte.md`. Rot lässt sich nicht
  überspringen. Gelb nur mit ausdrücklich bestätigtem Risiko, mit Datum in
  `docs/plattform.md` unter „Bewusst übersprungen“.
- **Nach jedem Abschnitt** `docs/plattform.md` fortschreiben und einen
  Commit vorschlagen. Die Person kann jederzeit aufhören.

## Abschnitt 0: Stand feststellen

1. `docs/plattform.md` lesen. Steht dort schon etwas, den Stand in zwei,
   drei Sätzen zusammenfassen und beim ersten offenen Abschnitt
   weitermachen.
2. `gh repo view --json visibility,nameWithOwner`: Ist das Repo öffentlich,
   anhalten (Pflichtpunkt P2) und zeigen, wie man es umstellt.
3. Arbeitsrechner prüfen: unter Windows
   `powershell -ExecutionPolicy Bypass -File scripts/pruefe-rechner.ps1`,
   sonst `sh scripts/pruefe-rechner.sh` (Pflichtpunkt P3).
4. `npm install`, falls noch nicht geschehen, und `npm run zugang -- liste`.

## Abschnitt 1: Begrüßung und Haftungsausschluss

1. Kurz begrüßen und den Weg zeigen: planen, aufbauen (Server, Plattform,
   Profil), erweitern, Module entwickeln, selbst betreiben. Sagen, dass
   man jederzeit unterbrechen kann.
2. Erklären, wie die Zusammenarbeit läuft: Claude richtet ein, was per API
   geht. Die Person legt Konten an, erzeugt ein paar Schlüssel und trägt sie
   im eigenen Terminal ein.
3. Den Wortlaut aus `docs/haftungsausschluss.md` vollständig zeigen, dazu
   die drei Kernpunkte in Alltagssprache (ihr betreibt selbst, niemand von
   den Herausgebern hat Zugang, was die KI baut, müsst ihr prüfen).
4. Ausdrücklich bestätigen lassen, mit Namen (Pflichtpunkt P1). In
   `docs/plattform.md` eintragen: Version, Datum, Name. Unter „Herkunft“
   das Datum als Stand der Vorlage.

## Abschnitt 2: Weiche und Ausgangslage

Eine Runde:

- **„Wo soll deine Plattform laufen?“** Mietserver bei Hetzner
  (Empfehlung, weil dann fast alles per API geht), anderer Mietserver,
  oder Server im Haus (nur Linux, von außen nur per VPN, braucht die
  Person für Router und Firewall, siehe `docs/server-im-haus.md`).
- Wie vertraut bist du mit Servern, Domains und Terminal?
- Wer ist Ansprechperson, wer vertritt sie?
- Wo liegt eure Domain, wer verwaltet das DNS? Gibt es einen
  Passwort-Manager?

Antworten in `docs/plattform.md` (Steckbrief).

## Abschnitt 3: Konten und Zugänge

Für jedes Konto: wozu, Empfehlung, ungefähre Kosten (beim Anbieter
nachsehen), **auf das Unternehmen** anlegen. Zugänge in den
Passwort-Manager (Pflichtpunkte K1, K2, K3).

1. **Hetzner** (bei Mietserver Hetzner): Konto mit Zahlungsmittel. Neukunden
   müssen sich manchmal ausweisen, das dauert. Dann Token nach
   `docs/anleitungen/hetzner-token.md`, eingetragen als `HETZNER_TOKEN`.
   Prüfen: `npm run einrichten:hetzner -- pruefen` (zeigt auch, welche
   Servertypen gerade bestellbar sind). Will die Person kein Token: durch
   die Oberfläche von Hetzner führen.
2. **Mailversand (SMTP):** vorhandenes Postfach oder Versanddienst.
   Eintragen: `SMTP_HOST`, `SMTP_PORT`, `SMTP_BENUTZER`, `SMTP_PASSWORT`,
   `SMTP_ABSENDER`. Prüfen: `npm run einrichten:smtp -- --an <adresse>`.
   Ohne funktionierenden Mailversand gibt es keinen Login. Absender-Domain
   mit SPF, DKIM und DMARC ansprechen.
3. **Geheimnisse erzeugen:** `npm run geheimnisse` (darfst du selbst
   ausführen, es zeigt keine Werte). Danach die Person bitten, das
   Admin-Passwort für Coolify im eigenen Terminal anzusehen und in den
   Passwort-Manager zu übernehmen.
4. **SSH-Schlüssel** des Arbeitsrechners: gibt es keinen, die Person im
   eigenen Terminal `ssh-keygen -t ed25519` ausführen lassen (mit
   Passphrase). Der private Schlüssel verlässt den Rechner nie.

Eintragen unter „Konten“ in `docs/plattform.md` (ohne Werte, nur wo sie
liegen).

## Abschnitt 4: Server

**Mietserver bei Hetzner (per API):**

1. `npm run einrichten:hetzner -- ssh-schluessel --datei ~/.ssh/id_ed25519.pub`
2. `npm run einrichten:hetzner -- firewall --coolify-einrichtung`
   (öffnet 22, 80, 443 und vorübergehend 8000)
3. Mit der Person Servertyp und Ort festlegen (Ausgabe von `pruefen`),
   dann `npm run einrichten:hetzner -- server --name plattform --typ <typ> --ort <ort>`.
   Die IP-Adresse in `docs/plattform.md` eintragen.
4. Backup-Speicher gleich mit anlegen (Empfehlung):
   `npm run einrichten:hetzner -- storage-box --name backup --ssh-datei ~/.ssh/id_ed25519.pub`.
   Die Person übernimmt `STORAGE_BOX_PASSWORT` in den Passwort-Manager.

**Anderer Anbieter oder Server im Haus:** durch die Oberfläche führen bzw.
mit der IT klären. Ubuntu LTS in der Version, die der server-starter
unterstützt.

**Absichern mit dem server-starter.** Der server-starter ist ein eigenes
Repo. Nichts davon hierher kopieren.

> **Offener Punkt, vor dem Absichern lesen:** Der server-starter verbietet
> in der aktuellen Fassung den root-Login ganz (`PermitRootLogin no`) und
> leert die erlaubten Schlüssel von root. Coolify braucht aber den
> root-Login per Schlüssel (`prohibit-password`) und seinen Schlüssel bei
> root. Prüfe im server-starter, ob es inzwischen eine Einstellung für
> Coolify gibt. Gibt es sie nicht: die Person darauf hinweisen, dass
> Coolify nach der Härtung nicht mehr ausrollen kann, und mit ihr
> entscheiden (Härtung anpassen, Coolify zuerst installieren und die
> Einstellungen danach im server-starter-Repo übernehmen). Entscheidung in
> `docs/plattform.md` festhalten.

1. server-starter als eigenes privates Repo neben dieses legen, auf einem
   festen Release-Stand (dessen README).
2. Unter Windows braucht Ansible WSL; falls nötig einrichten lassen.
3. Berührungspunkte klären und in beiden Gedächtnis-Dateien festhalten:
   root-Login und Schlüssel von Coolify (siehe oben), Docker installiert
   Coolify selbst, Ports 22/80/443 offen und 8000 nur bis zur eigenen
   Domain, kein zusätzlicher Traefik (Coolify bringt einen Proxy mit),
   Backup-Weg (`docs/backup.md`).
4. Zweites Terminal im Ordner des server-starter, dort `claude` und
   `/onboarding`.
5. Audit-Ergebnis übernehmen, S1 bis S5 von außen prüfen (Pflichtpunkte).

## Abschnitt 5: Coolify

1. **DNS:** Einträge für Plattform und Coolify auf die IP des Servers.
   Domain bei Hetzner:
   `npm run einrichten:hetzner -- dns --zone <domain> --name plattform --ip <ip>`
   und dasselbe für `coolify`. Sonst nach `docs/anleitungen/dns-von-hand.md`.
   Mit `nslookup` prüfen, ob die Einträge wirken.
2. **Installieren mit erstem Admin:**
   `npm run einrichten:coolify-installieren -- --server <ip> --admin <mail>`.
   Das Skript setzt den ersten Admin gleich bei der Installation, es gibt
   also kein offenes Zeitfenster.
3. **Die drei Handgriffe der Person** nach
   `docs/anleitungen/coolify-api-token.md`: anmelden (Zwei-Faktor
   einschalten), Domain für Coolify setzen, API einschalten, Token mit
   7 Tagen Laufzeit erzeugen und als `COOLIFY_URL` und `COOLIFY_TOKEN`
   eintragen. **Sofort prüfen, ob die Anmeldung klappt.** Erscheint statt
   der Anmeldung eine Registrierung, soll sich die Person sofort
   registrieren.
4. `npm run einrichten:hetzner -- port-8000-schliessen` (Pflichtpunkt L3).
5. `npm run einrichten:coolify -- pruefen`.

## Abschnitt 6: Plattform per API

1. **Zwei Fragen an die Person** (Ergebnis in den Steckbrief):
   - **Wer darf hinein?** Alle mit Adresse der Firmen-Domain oder nur auf
     Einladung (Pflichtpunkt L9). Wird nach dem ersten Anmelden im Admin
     eingestellt.
   - **Welche Nachvollziehbarkeit von Änderungen braucht ihr?** Alle Daten,
     nur Admin-Einstellungen oder keine.
2. Vorher: `npm run pruefen` grün, alles committet und gepusht (die Person
   bestätigt den Push).
3. **Einrichten:**
   `npm run einrichten:coolify -- einrichten --repo <besitzer>/<repo> --domain <plattform-domain> --admin <mail>`.
   Legt Projekt, Datenbank, Deploy Key (auch bei GitHub), API ohne
   öffentliche Domain, Web, alle Umgebungsvariablen, Volume, Healthchecks
   und den Webhook für automatisches Ausrollen an.
4. **Ausrollen:** `npm run einrichten:coolify -- ausrollen` (erst API,
   dann Web, mit Warten auf das Ergebnis). Scheitert es, die Logzeilen
   lesen und `docs/fehlerbilder.md` heranziehen.
5. **Prüfen** (Pflichtpunkte L1, L2, L4, L10):
   `curl -s https://<domain>/api/health`, Umleitung von HTTP auf HTTPS,
   Anmeldung der Person mit Code aus der Mail. Erst wenn sie sich selbst
   angemeldet hat, ist der Schritt fertig.
6. **Automatisches Ausrollen testen:** kleine Änderung (z. B. an
   `docs/plattform.md`) committen, pushen, in Coolify bzw. mit
   `npm run einrichten:coolify -- status` prüfen, ob ein Ausrollen startet.
   Klappt das nicht: Rückfallebene `docs/anleitungen/github-app.md`.
7. **Hinweise auf Sicherheitslücken:** `gh api -X PUT repos/<repo>/vulnerability-alerts`
   und `gh api -X PUT repos/<repo>/automated-security-fixes`, danach prüfen
   (Pflichtpunkt L11).

**Rückfallebene ohne API:** `docs/coolify.md` beschreibt denselben Aufbau
per Klick.

## Abschnitt 7: Zweiter Admin

Empfehlen, eine zweite Person als Admin einzuladen (Pflichtpunkt L8, gelb).

## Abschnitt 8: Backup und Restore-Test

Harte Regel: **Die Plattform ist erst fertig, wenn ein Backup von Datenbank
und hochgeladenen Dateien gelaufen ist, außer Haus liegt, bei Fehlern eine
Meldung kommt und ein Restore-Test mit Datum in `docs/plattform.md` steht**
(Pflichtpunkte L5 bis L7). Ablauf nach `docs/backup.md`, Ziel ist die
Storage Box aus Abschnitt 4.

Will die Person das verschieben: unter „Offene Punkte“ mit Datum „Plattform
läuft ohne geprüftes Backup“ eintragen und bei jeder Sitzung erinnern.

## Abschluss

1. Pflichtpunkte durchgehen, Ampel zeigen.
2. Erinnern: Coolify-Token läuft nach sieben Tagen ab; das Hetzner-Token
   kann gelöscht werden, wenn nichts mehr anzulegen ist.
3. Nächster Schritt: `/profil`.
4. Commit vorschlagen: „Plattform eingerichtet: <Stand>“.
