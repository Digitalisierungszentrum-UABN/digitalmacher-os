# Bevor du startest

Diesen Schritt erledigst du vorab und allein. Er dauert je nach Rechner
30–60 Minuten. Danach ist dein Arbeitsrechner startklar und du hast dein
eigenes Repo.

> **Arbeitsrechner** ist der Rechner, auf dem du mit der Claude-App baust. Die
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
| Claude-Desktop-App mit einem Claude-Abo (Pro oder höher) | führt dich durch alles, Bereich „Code“ | kostenpflichtig |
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
4. **Claude-App:** von claude.com/download die Desktop-App für Windows
   herunterladen, installieren und mit deinem Claude-Konto anmelden.

### Mac

1. **Git:** Im Terminal `git --version` eingeben. Fehlt Git, bietet macOS
   die Installation der Entwicklerwerkzeuge an.
2. **Node.js:** von nodejs.org die LTS-Version herunterladen und
   installieren.
3. **GitHub CLI:** von cli.github.com herunterladen und installieren.
4. **Claude-App:** von claude.com/download die Desktop-App für macOS
   herunterladen, installieren und mit deinem Claude-Konto anmelden.

> Nach der Installation von Node.js die Claude-App einmal ganz beenden und
> neu starten, damit sie Node.js findet.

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

Das Skript meldet in einfachen Worten, was fehlt.

## 5. In der Claude-App öffnen

1. Claude-App öffnen, oben den Bereich **Code** wählen.
2. Unter dem Eingabefeld **Local** wählen, dann über das Ordner-Symbol
   **Open folder…** den Ordner deines Repos auswählen.
3. Fragt die App, ob du dem Ordner vertraust: bestätigen. Es ist dein
   eigenes Repo.
4. Im Chat eingeben: `/plattform-einrichten`

Rechts öffnet sich der Einrichtungs-Assistent. Er zeigt dir bei jedem
Schritt, was zu tun ist.

## Wenn du nicht weiterkommst

Notiere, bei welchem Schritt es hakt und was auf dem Bildschirm steht. Mit
dieser Beschreibung kann dir auch Claude Code oder ein Dienstleister aus der
Region weiterhelfen. Fehlermeldungen im Terminal der App kannst du auch
einfach Claude im Chat zeigen.
