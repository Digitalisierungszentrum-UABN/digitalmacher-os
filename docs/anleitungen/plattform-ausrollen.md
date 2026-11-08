# Plattform einrichten und ausrollen

Claude richtet jetzt in Coolify alles für deine Plattform ein und rollt sie
aus. Du musst dabei nichts tun. Es dauert meist 5–15 Minuten.

## Was passiert

1. Eine **Datenbank** wird angelegt. Sie ist nur intern erreichbar.
2. Coolify bekommt **Lesezugriff auf dein Repo** bei GitHub (Deploy Key,
   nur lesen).
3. Zwei Dienste entstehen: die **API** (nur intern) und die **Oberfläche**
   unter deiner Domain.
4. Alle Einstellungen werden eingetragen, auch Passwörter, ohne dass sie
   irgendwo angezeigt werden.
5. Die Plattform wird **gebaut und gestartet**, erst die API, dann die
   Oberfläche.
6. Ab jetzt rollt jede Änderung, die Claude baut, nach deiner Bestätigung
   **automatisch** aus.

## Danach: zum ersten Mal anmelden

1. Deine Plattform im Browser öffnen, z. B. `https://plattform.firma.de`.
2. Deine Mailadresse eingeben, **Code anfordern**.
3. Den Code aus der Mail eingeben. Fertig.

## Wenn keine Mail ankommt

- Im **Spam-Ordner** nachsehen.
- **Microsoft 365:** Mails können in der **Quarantäne** landen. Im
  Microsoft-Defender-Portal nachsehen oder die IT fragen.
- Ein paar Minuten warten und einen neuen Code anfordern.
- Claude prüft mit dir, ob der Mailversand richtig eingerichtet ist.

## Wer darf hinein?

Nach der ersten Anmeldung legst du im Admin unter **Zugang** fest:
- alle mit einer Mailadresse eurer Firma, oder
- nur Personen, die ein Admin einlädt.
