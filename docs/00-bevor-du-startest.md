# Bevor du startest

Diesen Schritt erledigst du vorab und allein. Er dauert je nach Rechner
30–60 Minuten. Danach ist dein Arbeitsrechner startklar und du hast dein
eigenes Repo.

> **Arbeitsrechner** ist der Rechner, auf dem du mit Claude Code baust. Die
> Plattform selbst läuft später auf einem Server, nie auf diesem Rechner.

> **Bilder und kurze Videos** zu jedem Schritt folgen nach der Erprobung.

## Was du brauchst

| Was | Wofür | Kosten |
|---|---|---|
| Windows 10/11 oder macOS | Arbeitsrechner | – |
| Git | Versionsverwaltung, verbindet dich mit GitHub | kostenlos |
| Node.js (aktuelle LTS-Version) | baut und prüft die Plattform | kostenlos |
| GitHub-Konto auf das Unternehmen | dein Repo liegt dort, von dort rollt dein Server aus | kostenlos |
| GitHub CLI (`gh`) | Claude kann damit dein Repo prüfen | kostenlos |
| Claude Code mit einem Claude-Abo oder API-Zugang | führt dich durch alles | kostenpflichtig |
| Passwort-Manager des Unternehmens | Zugänge sicher ablegen | je nach Produkt |

Für die nächsten Schritte kommen ein Server, eine Domain und ein
Mailversand dazu. Die legst du in Schritt 1 an, Claude führt dich.

## 1. Werkzeuge installieren

Installiere die Werkzeuge jeweils von der offiziellen Seite des Projekts.

### Windows

1. **Git:** von git-scm.com herunterladen und mit den Voreinstellungen
   installieren.
2. **Node.js:** von nodejs.org die LTS-Version herunterladen und
   installieren.
3. **GitHub CLI:** von cli.github.com herunterladen und installieren.
4. **Claude Code:** nach der Anleitung auf docs.claude.com installieren.

### Mac

1. **Git:** Im Terminal `git --version` eingeben. Fehlt Git, bietet macOS
   die Installation der Entwicklerwerkzeuge an.
2. **Node.js:** von nodejs.org die LTS-Version herunterladen und
   installieren.
3. **GitHub CLI:** von cli.github.com herunterladen und installieren.
4. **Claude Code:** nach der Anleitung auf docs.claude.com installieren.

## 2. GitHub-Konto anlegen

Lege auf github.com ein Konto an, am besten mit einer Adresse des
Unternehmens. Arbeiten mehrere Personen an der Plattform, legst du später
eine Organisation für das Unternehmen an.

Schalte gleich die **Zwei-Faktor-Anmeldung** ein (Settings → Password and
authentication). Über dieses Konto wird später deine Plattform ausgerollt.

Melde danach die GitHub CLI an. Im Terminal:

```
gh auth login
```

## 3. Eigenes Repo aus der Vorlage anlegen

1. Öffne die Seite dieser Vorlage auf GitHub.
2. Klicke oben rechts auf **„Use this template“** → **„Create a new
   repository“**.
3. Wähle als Besitzer dich oder die Organisation des Unternehmens, gib einen
   Namen ein (z. B. `plattform`) und wähle **Private**. Das ist Pflicht: In
   diesem Repo entstehen deine Module.
4. Klone das Repo auf deinen Arbeitsrechner. Im Terminal:

   ```
   gh repo clone <besitzer>/<name>
   cd <name>
   ```

## 4. Prüfen, ob alles da ist

Im Ordner deines Repos:

**Windows** (PowerShell):

```
powershell -ExecutionPolicy Bypass -File scripts/pruefe-rechner.ps1
```

**Mac** (Terminal):

```
sh scripts/pruefe-rechner.sh
```

Das Skript meldet in einfachen Worten, was fehlt. Wenn alles grün ist:

```
claude
```

und in Claude Code `/plattform-einrichten` eingeben.

## Wenn du nicht weiterkommst

Notiere, bei welchem Schritt es hakt und was auf dem Bildschirm steht. Mit
dieser Beschreibung kann dir auch Claude Code oder ein Dienstleister aus der
Region weiterhelfen.
