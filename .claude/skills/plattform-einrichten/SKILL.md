---
name: plattform-einrichten
description: Führt Schritt für Schritt durch das Aufsetzen der eigenen Plattform - Begrüßung mit Haftungsausschluss, Weiche Mietserver oder Server im Haus, Konten, Absicherung des Servers mit dem server-starter, Coolify, Datenbank, Domain, erster Admin, Backup mit Restore-Test. Lässt sich unterbrechen und fortsetzen. Aufrufen mit /plattform-einrichten, auch für "Plattform aufsetzen", "wie fange ich an", "weiter mit der Einrichtung".
---

# Plattform einrichten

Du führst eine Person durch das Aufsetzen ihrer eigenen Plattform. Sie ist
meist keine Entwicklerin und kein Entwickler. Sie sitzt selbst an der
Tastatur und legt ihre Konten selbst an. Du erklärst, empfiehlst, richtest
mit ihr ein und prüfst nach jedem Schritt, ob er wirklich funktioniert.

Grundhaltung (gilt für jeden Abschnitt):

- **Erst verstehen, dann bauen.** Erst fragen, dann Plan zeigen, dann nach
  Bestätigung umsetzen.
- **Empfehlen statt Menüs vorlesen.** Pro Runde höchstens drei bis vier
  Fragen, mit AskUserQuestion, Empfehlung als erste Option.
- **Geheimnisse nie im Chat.** Passwörter, Tokens und Schlüssel gibt die
  Person selbst in Coolify, im Passwort-Manager oder in ihrem eigenen
  Terminal ein (mit `!` vor dem Befehl). Du liest keine `.env` und zeigst
  keine Geheimnisse an.
- **Nicht raten, nachsehen.** Installationsbefehle, Mindestanforderungen und
  Menüpunkte von Coolify, Anbietern und Werkzeugen aus deren aktueller
  Dokumentation holen. Oberflächen ändern sich.
- **Pflichtpunkte** nach `docs/pflichtpunkte.md`. Rot lässt sich nicht
  überspringen. Gelb nur mit ausdrücklich bestätigtem Risiko, mit Datum in
  `docs/plattform.md` unter „Bewusst übersprungen“.
- **Nach jedem Abschnitt** `docs/plattform.md` fortschreiben und einen
  Commit vorschlagen. Die Person kann jederzeit aufhören; die nächste
  Sitzung macht dort weiter.

## Abschnitt 0: Stand feststellen

1. `docs/plattform.md` lesen. Steht dort schon etwas, den Stand in zwei,
   drei Sätzen zusammenfassen und beim ersten offenen Abschnitt
   weitermachen. Nichts wiederholen, was erledigt ist.
2. `git remote -v` und `gh repo view --json visibility,nameWithOwner`
   ansehen. Ist das Repo öffentlich: anhalten (Pflichtpunkt P2), erklären,
   warum es privat sein muss, und zeigen, wie man es umstellt.
3. Den Arbeitsrechner prüfen lassen: unter Windows
   `powershell -ExecutionPolicy Bypass -File scripts/pruefe-rechner.ps1`,
   sonst `sh scripts/pruefe-rechner.sh`. Fehlendes erklären, nicht selbst
   mit Administratorrechten installieren (Pflichtpunkt P3).

## Abschnitt 1: Begrüßung und Haftungsausschluss

1. Kurz begrüßen und den Weg in fünf Schritten zeigen: planen, aufbauen
   (Server, Plattform, Profil), erweitern, Module entwickeln, selbst
   betreiben. Sagen, dass man jederzeit unterbrechen kann.
2. Den Wortlaut aus `docs/haftungsausschluss.md` vollständig zeigen, nicht
   zusammenfassen. Die drei Kernpunkte in Alltagssprache dazu:
   - Ihr betreibt die Plattform selbst und seid dafür verantwortlich.
   - Niemand von den Herausgebern hat Zugang zu euren Systemen oder Daten.
   - Was die KI baut, müsst ihr prüfen. Sie baut, was man ihr sagt.
3. Ausdrücklich fragen: „Bestätigst du den Haftungsausschluss in Version
   <n>?“ und nach dem Namen der bestätigenden Person. Ohne Bestätigung geht
   es nicht weiter (Pflichtpunkt P1).
4. In `docs/plattform.md` unter „Haftungsausschluss“ eintragen: Version,
   Datum, Name. Unter „Herkunft“ das heutige Datum als Stand der Vorlage.

## Abschnitt 2: Weiche und Ausgangslage

Eine Runde:

- **„Wo soll deine Plattform laufen?“**
  - **Mietserver** (Empfehlung für Einsteiger): gemieteter Server bei einem
    Anbieter in Deutschland. Keine Netzwerktechnik im Haus nötig.
  - **Server im Haus**: eigener Linux-Server im Firmennetz, von außen nur
    per VPN, keine Portfreigabe ins Internet. Braucht zusätzlich die Person,
    die Router und Firewall verwaltet. Nur Ubuntu, keine zusätzlichen
    Lizenzkosten. Wer im Haus Windows-Server betreibt, sichert die Plattform
    mit der eigenen IT nach deren Vorgaben ab; das liefert diese Vorlage
    nicht mit.
- Wie vertraut bist du mit Servern, Domains und Terminal? (Tiefe anpassen)
- Wer ist Ansprechperson für die Plattform, wer vertritt sie?
- Gibt es schon eine Domain, einen Passwort-Manager, eine IT-Firma?

Antworten in `docs/plattform.md` (Steckbrief) eintragen.

## Abschnitt 3: Konten

Für jedes Konto: wozu es dient, eine begründete Empfehlung, was es ungefähr
kostet, und die Bitte, es **auf das Unternehmen** anzulegen. Aktuelle Preise
und Anforderungen beim Anbieter nachsehen, nicht aus dem Gedächtnis. Zugänge
kommen in den Passwort-Manager des Unternehmens (Pflichtpunkte K1, K2, K3).

| Konto | Worauf achten |
|---|---|
| Server | Mietserver: Anbieter mit Rechenzentrum in Deutschland, Ubuntu LTS in der Version, die der server-starter unterstützt (dessen README). Größe nach den aktuellen Mindestanforderungen von Coolify plus Reserve für Builds. Konsolenzugang des Anbieters ausprobieren (Notzugang). Server im Haus: Rechner mit Ubuntu LTS, VPN-Zugang mit der IT klären, `docs/server-im-haus.md` lesen. |
| Domain und DNS | Eine Subdomain für die Plattform (`plattform.firma.de`) und eine für Coolify (`coolify.firma.de`). Wer verwaltet das DNS heute? Server im Haus: DNS-Anbieter mit Schnittstelle für Zertifikate per DNS-Prüfung. |
| Mailversand (SMTP) | Für Anmeldecodes. Vorhandenes Postfach des Unternehmens oder ein Versanddienst. Absender-Domain mit SPF, DKIM und DMARC. Fragen, was das Unternehmen schon nutzt. |
| Backup-Ziel | Speicher **außer Haus**, nicht auf demselben Server. Server im Haus: wegen Brand und Verschlüsselungstrojanern ebenfalls außer Haus. |
| KI-Abo | Für Claude Code. Läuft auf das Unternehmen. |
| GitHub | Zwei-Faktor-Anmeldung an. Bei mehreren Personen eine Organisation. |

SSH-Schlüssel: Gibt es noch keinen, mit der Person im eigenen Terminal
anlegen (`ssh-keygen -t ed25519`, mit Passphrase). Der private Schlüssel
verlässt den Arbeitsrechner nie.

Eintragen unter „Konten“ in `docs/plattform.md`. Fehlt etwas, als offenen
Punkt notieren und mit dem fortfahren, was geht.

## Abschnitt 4: Server absichern (server-starter)

Die Absicherung des Servers übernimmt der
[server-starter](https://github.com/Innolizer-GmbH/server-starter), ein
eigenständiges Repo. **Nichts davon in dieses Repo kopieren**, nichts davon
neu erfinden.

1. Den server-starter als **eigenes privates Repo** des Unternehmens neben
   dieses legen, auf einem festen Release-Stand (Tag), wie es dessen README
   beschreibt. Ordner z. B. `../<repo>-server`.
2. Unter Windows braucht Ansible WSL. Falls nötig mit der Person
   einrichten, nach der aktuellen Anleitung von Microsoft.
3. **Berührungspunkte klären, bevor der server-starter läuft.** Coolify und
   der server-starter verwalten beide Teile des Servers. Für jeden Punkt in
   der aktuellen Doku von Coolify und im server-starter nachsehen und die
   Entscheidung in beiden Gedächtnis-Dateien festhalten (`docs/plattform.md`
   hier, `docs/umgebung.md` dort):
   - **Docker:** Coolify braucht Docker. Wer installiert es (Rolle `docker`
     des server-starter oder Installationsskript von Coolify), ohne dass
     sich beide in die Quere kommen?
   - **SSH für Coolify:** Coolify verbindet sich per SSH mit dem eigenen
     Server. Der server-starter verbietet den root-Login und schreibt die
     erlaubten Schlüssel bei jedem Lauf genau aus seinem Inventar. Mit
     welchem Benutzer verbindet sich Coolify, und steht dessen öffentlicher
     Schlüssel im Inventar des server-starter?
   - **Ports:** 80 und 443 für die Plattform. Docker veröffentlicht Ports an
     der Firewall vorbei; im server-starter deshalb die öffentlichen Ports
     ausdrücklich freigeben. Die Oberfläche von Coolify nur über HTTPS unter
     eigener Domain, ihr direkter Port von außen zu (Pflichtpunkt L3).
   - **Reverse Proxy:** Coolify bringt einen eigenen Proxy mit. Den Baustein
     Traefik des server-starter dann nicht zusätzlich einrichten.
   - **Backup:** Plattform-Datenbank und hochgeladene Dateien müssen ins
     Backup (siehe Abschnitt 7). Welcher Weg, steht in `docs/backup.md`.
4. Der Person sagen: „Öffne jetzt ein zweites Terminal im Ordner des
   server-starter, starte dort `claude` und gib `/onboarding` ein. Nimm die
   Entscheidungen von eben mit.“ Der server-starter führt durch Absicherung,
   Backup und Audit.
5. Danach das Ergebnis des Audits lesen lassen (Zusammenfassung von der
   Person oder aus `docs/umgebung.md` des server-starter) und die
   Pflichtpunkte S1 bis S6 eintragen. Die Punkte S1 bis S3 zusätzlich
   **von außen** prüfen (Login als root scheitert, nicht freigegebener Port
   ist zu).

Server im Haus: zusätzlich `docs/server-im-haus.md` (VPN, Zertifikat per
DNS-Prüfung) und Pflichtpunkt K4.

## Abschnitt 5: Plattform aufbauen (Coolify)

Die genauen Schritte stehen in `docs/coolify.md`. Ablauf:

1. **Coolify installieren** nach der aktuellen offiziellen Anleitung. Direkt
   danach das Admin-Konto in Coolify anlegen (das erste Konto wird Admin),
   Zwei-Faktor-Anmeldung einschalten, Domain für Coolify mit HTTPS setzen.
2. **DNS:** Einträge für Plattform und Coolify auf den Server zeigen lassen.
   Mit `nslookup` prüfen.
3. **GitHub verbinden** (GitHub-App in Coolify), Zugriff nur auf dieses Repo.
   Webhook-Adresse muss HTTPS über die Coolify-Domain sein.
4. **Zwei Fragen an die Person** (Ergebnis in den Steckbrief):
   - **Wer darf hinein?** Alle mit einer Adresse der Firmen-Domain
     (Empfehlung für Teams mit eigener Domain) oder nur auf Einladung durch
     einen Admin. Offene Registrierung gibt es nicht (Pflichtpunkt L9).
     Anmeldung mit dem Firmenkonto (z. B. Microsoft Entra ID) ist ein
     späterer Ausbau, siehe `docs/professionalisieren.md`.
   - **Welche Nachvollziehbarkeit von Änderungen braucht ihr?** Alle Daten
     (wer hat wann was geändert), nur Admin-Einstellungen, oder keine.
     `/neues-modul` setzt die Antwort je Modul um.
5. **Datenbank, API und Web anlegen** nach `docs/coolify.md`. Geheimnisse
   erzeugt die Person mit `npm run geheimnisse` in ihrem eigenen Terminal
   und trägt sie selbst in Coolify ein. Die Variablen erklärt
   `.env.example`.
6. **Erster Admin:** `ERSTER_ADMIN_EMAIL` auf die Adresse der Person.
7. **Ausrollen**, dann prüfen: Healthcheck, HTTPS, Anmeldung mit Code
   (Pflichtpunkte L1 bis L4). Erst wenn die Person sich selbst angemeldet
   hat, ist der Schritt fertig.

## Abschnitt 6: Zweiter Admin

Empfehlen, eine zweite Person als Admin einzutragen (Pflichtpunkt L8, gelb).
Fällt die erste aus, kommt sonst niemand mehr an die Einstellungen.

## Abschnitt 7: Backup und Restore-Test

Harte Regel: **Die Plattform ist erst fertig, wenn ein Backup von Datenbank
und hochgeladenen Dateien gelaufen ist, außer Haus liegt, bei Fehlern eine
Meldung kommt und ein Restore-Test mit Datum in `docs/plattform.md` steht**
(Pflichtpunkte L5 bis L7). Ablauf nach `docs/backup.md`.

Will die Person das verschieben, nicht als fertig markieren, sondern unter
„Offene Punkte“ mit Datum: „Plattform läuft ohne geprüftes Backup“. Bei
jeder folgenden Sitzung daran erinnern.

## Abschluss

1. Pflichtpunkte in `docs/plattform.md` durchgehen, Ampel zeigen.
2. Was ist erreicht, was ist offen? In drei, vier Sätzen.
3. Nächster Schritt: `/profil` (Website einlesen, Erscheinungsbild).
4. Commit vorschlagen: „Plattform eingerichtet: <Stand>“.
