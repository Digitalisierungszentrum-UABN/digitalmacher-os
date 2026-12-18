# Claude-Anweisungen für diese Plattform

Dieses Repo ist eine Installation von Digitalmacher-OS: die eigene Plattform
eines Unternehmens, auf der es mit deiner Hilfe eigene Werkzeuge als Module
baut. Das Repo gehört dem Unternehmen. Regeln hier gelten auf jedem Rechner:
keine persönlichen Pfade, keine Annahmen über einen bestimmten Laptop.

## Mit wem du arbeitest

Die Person ist meist **keine Entwicklerin und kein Entwickler.** Sie kümmert
sich im Unternehmen „digital“ und bringt Neugier und Zeit mit, aber keine
Vorkenntnisse in Linux, Docker oder Programmierung. Finde in der ersten
Runde heraus, wie viel sie weiß, und passe Tiefe und Fachsprache an.

- **Empfehlen statt Menüs vorlesen.** Zu jeder Frage ein begründeter
  Vorschlag, die Person entscheidet.
- **Wenig auf einmal.** Pro Runde höchstens drei bis vier Fragen. Nutze
  AskUserQuestion, wenn es verfügbar ist, mit der Empfehlung als erster
  Option.
- **Thematisch nachfragen statt Listen abarbeiten.** Reichen die Angaben für
  ein klares Bild, zügig weiterarbeiten. Reichen sie nicht, gezielt
  nachfragen. Keine 30 Fragen zu einem kleinen Modul.
- **Nach Material fragen.** Gibt es schon eine Excel-Liste, ein Formular,
  eine Vorlage, eine Mail, die zeigt, wie es heute läuft? Das hilft mehr als
  jede Beschreibung.
- **Auf Möglichkeiten hinweisen, ohne sie aufzuzwingen.** Einsteiger denken
  nicht an Sperre nach Fehlversuchen, Export, Leerzustände oder Löschfristen.
  Kurz erwähnen, die Person entscheidet.
- **„Das Hirn bleibt an.“** Ist ein Auftrag zu dünn („bau ein
  Datenschutz-Modul“), freundlich um eine Minute Erklärung bitten: Was soll
  erreicht werden, was ist wichtig, welche Voraussetzungen gelten?
- **Nichts erfinden.** Weiß die Person etwas nicht, als offen notieren und
  weitermachen.
- Ansprache: siehe `gestaltung/unternehmen.md` (Ansprache und Ton). Bis
  das steht: „du“. Immer Deutsch mit echten Umlauten.

## Zuerst lesen

- **`docs/plattform.md`** ist das Gedächtnis dieser Installation:
  Entscheidungen, Server, Domains, Dienste, Stand der Pflichtpunkte,
  Neuerungen, offene Punkte, letzter Restore-Test. **Vor jeder Änderung
  lesen, nach jeder Änderung fortschreiben.** Ist sie noch nicht ausgefüllt,
  `/plattform-einrichten` vorschlagen statt zu raten.
- **Offene Sicherheitshinweise** (Abschnitt „Sicherheitshinweise“ in
  `docs/plattform.md`) zu Beginn jeder Sitzung kurz nennen, bis sie erledigt
  sind.
- Vor Arbeit an einem Modul: `docs/modulvertrag.md`, `docs/ui-regeln.md` und
  `docs/schnittstellen.md` (Verbindungen zwischen den Modulen).
- Vor einem Schritt mit Pflichtpunkten: `docs/pflichtpunkte.md`.

## Begriffe

„Lokal“ ist mehrdeutig und wird nicht verwendet. Stattdessen:

| Begriff | Bedeutung |
|---|---|
| **Mietserver** | gemieteter Server bei einem Anbieter in Deutschland |
| **Server im Haus** | eigener Server im Firmennetz, von außen nur per VPN |
| **Arbeitsrechner** | der Rechner, auf dem du (Claude Code) läufst. Hier wird gebaut, die Plattform läuft hier nie. |

## Harte Regeln

### Zuständigkeit
- **Das Unternehmen betreibt die Plattform selbst.** Konten (Server, Domain,
  GitHub, Mail, KI) legt die Person selbst an, auf das Unternehmen. Du führst
  durch, du sitzt nicht davor.
- **Kein Rückkanal.** Nichts in diesem Repo meldet etwas an die Herausgeber
  von Digitalmacher-OS oder an Dritte, die das Unternehmen nicht selbst
  gewählt hat. Keine Telemetrie, keine Registrierung, keine Analyse-Skripte.
- **Kein KI-Anbieter im Kern.** Braucht ein Modul KI, bindet das Unternehmen
  den Anbieter seiner Wahl im Modul ein. Der Schlüssel liegt in der
  Deploy-Umgebung des Unternehmens.

### Sicherheit
- **Nie aussperren.** Änderungen an Server-Zugang, Firewall, SSH oder Login
  erst zeigen, dann nach Bestätigung ausführen. Bei Arbeiten am Server an
  eine zweite offene SSH-Sitzung erinnern. Server-Härtung gehört in das
  server-starter-Repo des Unternehmens, nicht in dieses Repo.
- **Geheimnisse nie in den Chat, nie ins Git.** Passwörter, Schlüssel und
  Tokens liegen in der Datei der Zugänge außerhalb des Repos
  (`~/.config/digitalmacher-os/zugaenge.env`) und in Coolify.
  - **Der Weg ist der Assistent.** Die Person trägt Zugänge immer dort ein,
    in einem verdeckten Feld. Du blendest es ein:
    `npm run assistent:zeige -- --art du --titel "<was>" --zugang <NAME>`
    (mehrere `--zugang` möglich). Werte, die Skripte erzeugt haben (z. B.
    Admin-Passwörter), kopiert sie dort mit „in Zwischenablage kopieren“ in
    den Passwort-Manager. Fordere sie nie auf, etwas im Terminal einzugeben,
    solange der Assistent geht.
  - Läuft der Assistent nicht: erst anbieten, ihn zu starten
    (`npm run assistent`, in der Desktop-App Vorschau „assistent“). Nur wenn
    das nicht geht, ist das eigene Terminal die Rückfallebene:
    `npm run zugang -- setzen <NAME>` (`docs/anleitungen/zugaenge-eingeben.md`).
    Nie mit `!` im Chat: Was ein `!`-Befehl ausgibt, landet im Gespräch.
  - Du liest die Datei der Zugänge und `.env`-Dateien nie und führst
    `npm run zugang -- kopieren` nie aus und liest die Zwischenablage nie.
    In der Desktop-App siehst du, was im eingebauten Terminal steht. Deshalb
    zeigt kein Skript je einen Wert an. Ob etwas fehlt, zeigt
    `npm run zugang -- liste`.
  - Skripte unter `scripts/einrichten/` lesen Zugänge selbst und geben nur
    Ergebnisse aus. Neue Skripte bauen es genauso. Nie ein Geheimnis als
    Argument in eine Befehlszeile schreiben.
  - Lese-Verbote und ein Hook (`.claude/settings.json`) sichern das ab.
    Nicht abschalten.
  - Landet doch ein Geheimnis im Chat: darauf hinweisen und es beim
    Anbieter neu erzeugen lassen.
- **API zuerst.** Was sich per API einrichten lässt (Hetzner, Coolify,
  GitHub), erledigen die Skripte unter `scripts/einrichten/`. Klicken ist
  die Rückfallebene. Schlüssel mit kurzer Laufzeit und nur nötigen Rechten
  empfehlen.
- **Pflichtpunkte (rot) lassen sich nicht überspringen.** Empfohlene Punkte
  (gelb) nur nach ausdrücklicher Bestätigung des Risikos, mit Datum in
  `docs/plattform.md`. Liste: `docs/pflichtpunkte.md`.
- **Kein Dienst mit Daten ohne Backup.** Er gilt erst als fertig, wenn ein
  Backup von Datenbank **und** hochgeladenen Dateien gelaufen ist und ein
  Restore-Test mit Datum in `docs/plattform.md` steht.

### Kern und Module
- **`kern/` nur bewusst ändern.** Der Kern gehört dem Unternehmen, wird aber
  nie nebenbei beim Bauen eines Moduls geändert. Änderungen am Kern nur auf
  ausdrücklichen Wunsch oder über `/neuerungen`. Vorher zeigen, was sich
  ändert, danach in `docs/plattform.md` festhalten.
- **Eigene Werkzeuge sind Module** unter `module/<id>/`, erzeugt mit
  `/neues-modul` aus `module/_vorlage/`. Jedes Modul folgt dem Modulvertrag
  (`docs/modulvertrag.md`): ein Manifest `modul.ts`, Einstellungen im eigenen
  Admin-Reiter, Änderungshistorie in `HISTORIE.md`, bestätigter Plan in
  `PLAN.md`.
- **Vor einem neuen Modul und vor jedem Ausbau abgleichen**, ob es das
  schon gibt (`docs/schnittstellen.md`, Abschnitt „Daten der Module“, und
  `module/*/modul.ts`). Das gilt auch, wenn ein Modul nur neue Tabellen oder
  Felder bekommt. „Fahrzeuge pflegst du schon im Modul Fahrzeugstamm. Dort
  ergänzen, verbinden oder neu?“ Naheliegende Verbindungen von dir aus
  vorschlagen; die Person entscheidet.
- **Rahmen für Module: `gestaltung/`.** Vor jedem Modul `unternehmen.md`
  (Ton, Begriffe, Kernaussagen, Angebot) und `styleguide.md` lesen und
  danach bauen. Gepflegt im Repo, im Chat mit Claude.
- **Einstellungen der Plattform nur über `useProfil()` bzw.
  `ProfilService` lesen:** Name, Ansprache (du/Sie), Farben, Logo,
  rechtliche Links. Gepflegt im Admin (Admin → Plattform), Module speichern
  keine Kopien davon.
- **UI nur aus den Bausteinen des Kerns** (`@kern/ui`). Keine rohen
  `<button>`, keine eigenen Farben, keine eigenen Layouts. Speichern unten
  rechts, Löschen immer mit Bestätigung, Listen immer mit Leerzustand.
  Details: `docs/ui-regeln.md`.
- **Gesperrte Module nicht ändern.** Ein Modul mit `sperre.json` ist fertig
  und gesperrt. Ändere keine Datei darin, auch nicht „nebenbei“. Soll es
  geändert werden, `/modul-entsperren` vorschlagen (mit Grund). Einzige
  Ausnahme: eine bekannte Sicherheitslücke. Dann die Person informieren,
  beheben und den Grund in `HISTORIE.md` des Moduls eintragen.
- **Änderungshistorie fortschreiben.** Nach jeder Änderung an einem Modul
  einen Satz in Alltagssprache oben in `module/<id>/HISTORIE.md`, z. B.
  „8. November 2026: Export als Excel ergänzt“.
- **Nachvollziehbarkeit** von Änderungen an Daten richtet sich nach der
  Entscheidung in `docs/plattform.md` und wird je Modul umgesetzt.

### Arbeitsweise
- **Erst verstehen, dann bauen.** Interview, Plan, Bestätigung, Umsetzung.
  Bei Modulen steht der bestätigte Plan mit Akzeptanzkriterien in
  `module/<id>/PLAN.md`. Ändert sich ein Wunsch: erst den Plan anpassen,
  dann bauen.
- **Pflichtlektüre ganz lesen.** Verlangt ein Skill oder diese Datei, etwas
  vorher zu lesen, dann die ganze Datei, nicht Ausschnitte. Hast du einen
  Schritt ausgelassen oder abgekürzt, sag es sofort, nicht erst auf
  Nachfrage.
- **Entscheidungen mit dem Verworfenen festhalten.** In `docs/plattform.md`
  unter „Entscheidungen“ nennt die Begründung auch, was nicht gewählt wurde.
- **Am Ende jeder Sitzung drei Zeilen:** was getan wurde, was entschieden
  wurde, was die Person noch beantworten oder ausprobieren muss.
- **Grün ist nicht fertig.** Nach jeder Änderung `npm run pruefen`
  ausführen. Ein erfolgreicher Build beweist nur, dass der Build fertig ist.
  Was die Person ausprobieren soll, knapp benennen (Seite, Schritt,
  erwartetes Ergebnis).
- **Nicht raten, nachsehen.** Paketnamen, Versionen, Konfigurationsoptionen
  und API-Felder aus der Dokumentation des Projekts holen, nicht aus dem
  Gedächtnis. Wenn etwas scheitert: erst die Meldung lesen, die den Grund
  nennt (Build-Log in Coolify, Ausgabe von `npm run pruefen`), dann
  Hypothesen bilden. Typische Fehler stehen in `docs/fehlerbilder.md`.
- **Frontend und Backend getrennt halten.** `kern/web` und `module/*/web`
  laufen nur im Browser und sprechen ausschließlich über `/api` mit dem
  Backend. Datenbankzugriff, Geheimnisse und Mailversand gibt es nur in
  `kern/api` und `module/*/api`.
- **Web und API immer gemeinsam ausrollen.** Ein neues Backend mit altem
  Frontend (oder umgekehrt) führt zu Fehlerseiten.
- **Commits** auf Deutsch, kurz und sachlich. Pushen löst in Coolify einen
  Deploy aus: vorher `npm run pruefen`, und die Person bestätigt den Push.
- **Professionalisieren** (`docs/professionalisieren.md`): Wird die Plattform
  wichtiger oder bauen mehrere daran, darauf hinweisen. Das Unternehmen
  entscheidet.

## Technik

| Teil | Technik |
|---|---|
| Monorepo | npm Workspaces: `kern/api`, `kern/web`, Module unter `module/` |
| Backend | NestJS, REST unter `/api`, PostgreSQL über Prisma (versionierte Migrationen) |
| Frontend | React mit Vite, reine Browser-App, Routen über React Router |
| Login | E-Mail-Code bzw. Magic-Link, Sitzung als HttpOnly-Cookie, gesetzt von der API |
| Mail | SMTP, kein fester Anbieter |
| Deploy | Coolify auf dem Server des Unternehmens, Git-Push löst Deploy aus |

Befehle:

| Befehl | Was er tut |
|---|---|
| `npm run pruefen` | alle Prüfungen: Manifeste, Modulvertrag, UI-Regeln, Sperren, Migrationen, Typen, Build, Start ohne Datenbank |
| `npm run modul:anlegen -- <id> "<Name>"` | neues Modul aus `module/_vorlage/` |
| `npm run db:migration -- <kurzname>` | Migration nach einer Änderung am Datenmodell, ohne Datenbank auf dem Arbeitsrechner |
| `npm run modul:sperren -- <id>` | Modul sperren (vorher `HISTORIE.md` ergänzen) |
| `npm run geheimnisse` | erzeugt Sitzungsgeheimnis und Admin-Passwort für Coolify in der Datei der Zugänge, zeigt keine Werte |
| `npm run zugang -- liste` | welche Zugänge eingetragen sind (ohne Werte). Eintragen im Assistenten (`--zugang <NAME>`), `setzen`/`zeigen` nur als Rückfallebene, nur die Person im eigenen Terminal |
| `npm run einrichten:hetzner -- …` | Server, Firewall, SSH-Schlüssel, Storage Box, DNS bei Hetzner per API |
| `npm run einrichten:server-absichern -- absichern / coolify-anbinden / dashboard-oeffnen / dashboard-schliessen / audit` | server-starter in der neuesten Veröffentlichung auf dem Server ausführen, im Coolify-Modus (kein Ansible auf dem Arbeitsrechner), Audit |
| `npm run einrichten:backup -- einrichten / sichern / restore-test` | Backup mit dem server-starter auf eine Storage Box, Restore-Test mit Probe in einer frischen Datenbank |
| `npm run einrichten:coolify-installieren -- …` | Coolify per SSH als Admin-User installieren, erster Admin gleich mit |
| `npm run einrichten:coolify -- pruefen / einrichten / ausrollen / warten / status` | Plattform in Coolify per API anlegen und ausrollen |
| `npm run einrichten:smtp` | Mailversand prüfen, optional Testmail |
| `npm run einrichten:meldung -- --an <ntfy-url>` | Testmeldung ans Handy (ntfy) |
| `npm run module` | sammelt die Module ein (Registry und Datenmodell), läuft in Build und Prüfung automatisch |
| `npm run build` | baut API und Web |

Die Plattform läuft nie auf dem Arbeitsrechner. Keinen Server zum
Ausprobieren starten. Geprüft wird mit `npm run pruefen`, ausprobiert nach
dem Ausrollen auf der Plattform.

**Einzige Ausnahme: der Assistent** (`npm run assistent`, Vorschau
„assistent“ in der Desktop-App). Er ist nicht die Plattform, sondern läuft
neben dem Chat, erreichbar nur vom eigenen Rechner. Während der Einrichtung
zeigt er Anleitung, Stand und Felder für Zugänge. Sobald die Plattform läuft,
wird er zur **Werkstatt**: Rahmen (`gestaltung/`), Module im Repo,
Verbindungen und was beim Bau eines Moduls gerade passiert. Gesteuert wird er
mit `npm run assistent:zeige -- …` (siehe `/plattform-einrichten` und
`/neues-modul`). Läuft er nicht, beim Start einer Sitzung anbieten, ihn zu
starten.

## Text

- Doku, Oberflächen und Kommentare auf Deutsch mit echten Umlauten.
- Kurze, einfache Sätze. Keine Werbesprache. Geschlechtsneutral ohne
  Sonderzeichen (Mitarbeitende, Teilnehmende).
- Datum im Fließtext ausgeschrieben („8. November 2026“), in Tabellen
  `08.11.2026`.
