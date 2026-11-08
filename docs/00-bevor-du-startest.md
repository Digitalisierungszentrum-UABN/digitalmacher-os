# Bevor du startest

Diesen Schritt erledigst du vorab. Er dauert etwa 20–30 Minuten. Danach
ist dein Arbeitsrechner startklar und du hast dein eigenes Repo.

> **Arbeitsrechner** ist der Rechner, auf dem du mit der Claude-App baust.
> Die Plattform selbst läuft später auf einem Server, nie auf diesem
> Rechner.

> **Bilder und kurze Videos** zu jedem Schritt folgen nach der Erprobung.

## Was du brauchst

| Was | Wofür | Kosten |
|---|---|---|
| Windows 10/11 oder macOS | Arbeitsrechner | – |
| Claude-Abo (Pro oder höher) | Claude führt dich durch alles | kostenpflichtig |
| GitHub-Konto auf das Unternehmen | dein Repo liegt dort, von dort rollt dein Server aus | kostenlos |
| Passwort-Manager des Unternehmens | Zugänge sicher ablegen | je nach Produkt |

Alles Weitere (Node.js, GitHub CLI) installiert Claude für dich.

## 1. Installieren

**Windows:**

1. **Git** von git-scm.com herunterladen und mit den Voreinstellungen
   installieren. Die Claude-App braucht es unter Windows.
2. **Claude-App** von claude.com/download herunterladen, installieren und
   mit deinem Claude-Konto anmelden.

**Mac:**

1. **Claude-App** von claude.com/download herunterladen, installieren und
   mit deinem Claude-Konto anmelden. Git bringt der Mac mit; fehlt es,
   bietet macOS die Installation an.

## 2. GitHub-Konto

Lege auf github.com ein Konto an, am besten mit einer Adresse des
Unternehmens, und schalte die **Zwei-Faktor-Anmeldung** ein (Settings →
Password and authentication). Über dieses Konto wird später deine
Plattform ausgerollt.

## 3. Ordner anlegen und Claude starten

1. Lege einen leeren Ordner an, z. B. `Dokumente\plattform`.
2. Claude-App öffnen, oben **Code** wählen, unter dem Eingabefeld
   **Local** wählen, über das Ordner-Symbol **Open folder…** den leeren
   Ordner auswählen.
3. Diesen Text in den Chat kopieren und abschicken:

   > Bitte richte mir Digitalmacher-OS ein. Prüfe, ob Node.js (LTS) und die
   > GitHub CLI installiert sind, und installiere sie sonst, unter Windows
   > mit winget (Pakete `OpenJS.NodeJS.LTS` und `GitHub.cli`), auf dem Mac
   > mit dem Installer von nodejs.org und `brew install gh` bzw. dem
   > Installer von cli.github.com. Melde mich dann bei GitHub an
   > (`gh auth login --hostname github.com --git-protocol https --web --skip-ssh-key`).
   > Lege danach aus der Vorlage `AlexanderNikolausDZ/dz-digitalmacher-os`
   > ein **privates** Repo für mich an und klone es in diesen Ordner
   > (`gh repo create <name> --template AlexanderNikolausDZ/dz-digitalmacher-os --private --clone`).
   > Frag mich nach dem Namen für das Repo. Sag mir am Ende, wie es weitergeht.

4. Claude fragt dich zwischendurch nach Bestätigungen, z. B. für die
   Installation. Bei der Anmeldung bei GitHub öffnet sich der Browser: dort
   den angezeigten Code bestätigen.
5. Unter Windows: Nach der Installation von Node.js die Claude-App einmal
   **ganz beenden und neu starten**, damit sie Node.js findet. Claude sagt
   dir, wann.

## 4. Den eigenen Ordner öffnen

Wenn Claude fertig ist, liegt dein Repo in einem Unterordner. In der
Claude-App über **Open folder…** genau diesen Ordner öffnen. Fragt die App,
ob du dem Ordner vertraust: bestätigen, es ist dein eigenes Repo.

Dann im Chat eingeben: `/plattform-einrichten`

Rechts öffnet sich der Einrichtungs-Assistent. Er zeigt dir bei jedem
Schritt, was zu tun ist.

## Wenn du nicht weiterkommst

Beschreib Claude im Chat, was auf dem Bildschirm steht. Klappt die
Anmeldung bei GitHub über Claude nicht, öffne in der App das Terminal
(Schaltfläche **Terminal** oder Strg + ö) und gib dort
`gh auth login` ein. Mit dieser Beschreibung kann dir auch ein Dienstleister
aus der Region weiterhelfen.
