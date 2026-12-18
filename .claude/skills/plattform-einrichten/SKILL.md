---
name: plattform-einrichten
description: Führt Schritt für Schritt durch das Aufsetzen der eigenen Plattform - Begrüßung mit Haftungsausschluss, Vision (Name und Zweck der Plattform), Weiche Mietserver oder Server im Haus, Konten, Server bei Hetzner per API, Absicherung mit dem server-starter, Coolify mit erstem Admin, Rahmen und Gestaltung mit Vorschau, Plattform per Coolify-API, Domain, Backup mit Restore-Test. Lässt sich unterbrechen und fortsetzen. Aufrufen mit /plattform-einrichten, auch für "Plattform aufsetzen", "wie fange ich an", "weiter mit der Einrichtung".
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
- **Der Einrichtungs-Assistent zeigt, was gerade zu tun ist.** Er läuft
  neben dem Chat (Desktop-App: Vorschau „assistent“ aus
  `.claude/launch.json`; sonst `npm run assistent` und
  http://localhost:4321 im Browser). Er muss **immer zu dem passen, was
  gerade passiert**. Oben zeigt er groß, wer dran ist:

  | `--art` | Wann | Was du zusätzlich setzt |
  |---|---|---|
  | `du` | Die Person muss etwas tun (Konto anlegen, klicken, eintragen) | `--aufgabe "…"` je Handgriff (kurz, in Reihenfolge), `--fertig-wenn "<was sie im Chat schreibt>"`, ggf. `--zugang`, `--anleitung` |
  | `frage` | Du hast im Chat eine Frage gestellt und wartest auf Antwort | `--titel` mit dem Thema der Frage |
  | `claude` | Du arbeitest (Skript läuft, du liest, baust) | `--dauer "ca. 5 Minuten"`, `--hinweis` was passiert |
  | `info` | Nur Hintergrund, nichts zu tun | `--anleitung` |
  | `fertig` | Schritt abgeschlossen | `--hinweis` mit dem Ergebnis |

  **Regel: Bei jedem Wechsel sofort umstellen**, bevor du etwas anderes
  tust: vor jedem längeren Skript auf `claude`, vor jeder Frage im Chat auf
  `frage`, wenn die Person dran ist auf `du`, danach kurz `fertig`. Nie
  „du bist dran“ stehen lassen, während du arbeitest, und nie „Claude
  arbeitet“, während du auf die Person wartest.

  `npm run assistent:zeige -- --art <art> --etappe <A–H> --titel "<kurz>" [--aufgabe "…" …] [--fertig-wenn "…"] [--anleitung <name>] [--zugang <NAME> …] [--hinweis "<ein Satz>"] [--dauer "…"] [--vorschau]`.
  Am Ende `npm run assistent:zeige -- --leeren`. Der Chat bleibt der Ort
  für Fragen und Entscheidungen, der Assistent für Anleitung, Bilder und
  Eingaben. Läuft er nicht, geht alles auch ohne ihn.
- **Geheimnisse nie im Chat, nie mit `!`.** Die Person trägt Schlüssel,
  Tokens und Passwörter **im Assistenten** ein: Du setzt dafür
  `--zugang <NAME>`, dort erscheint ein verdecktes Feld. Das ist immer der
  Weg; nie zuerst das Terminal vorschlagen. Läuft der Assistent nicht, erst
  anbieten, ihn zu starten. Nur wenn das nicht geht, ist das Terminal die
  Rückfallebene (`npm run zugang -- setzen <NAME>`, Anleitung
  `docs/anleitungen/zugaenge-eingeben.md`). Du liest die Datei der Zugänge
  nie, die Zwischenablage auch nicht, und zeigst keinen Wert an. Ob alles
  da ist, siehst du mit `npm run zugang -- liste`. Schreibt die Person doch
  ein Geheimnis in den Chat: sofort darauf hinweisen, beim Anbieter neu
  erzeugen und den alten Wert löschen lassen.
- **Feste Befehle statt eigener Hilfsprogramme.** Für Zugänge und Server
  gibt es die Befehle unter `scripts/einrichten/` (z. B.
  `einrichten:coolify -- warten`, `-- status`, `-- pruefen`). Schreib
  keine eigenen Programme, die Zugänge lesen und benutzen. Reicht ein
  Befehl nicht, der Person sagen, was fehlt, und erst nach Zustimmung
  etwas Eigenes bauen. Fragt die Person, ob du an ihre Zugänge kommst,
  ehrlich antworten: Du siehst keine Werte, startest aber Programme, die
  sie benutzen. Deshalb kurze Laufzeiten und wenige Rechte.
- **Nicht raten, nachsehen.** Oberflächen und APIs ändern sich. Meldet ein
  Skript einen Fehler, die Meldung lesen und in der aktuellen Doku des
  Anbieters nachsehen.
- **Pflichtpunkte** nach `docs/pflichtpunkte.md`. Rot lässt sich nicht
  überspringen. Gelb nur mit ausdrücklich bestätigtem Risiko, mit Datum in
  `docs/plattform.md` unter „Bewusst übersprungen“.
- **Nach jedem Abschnitt** `docs/plattform.md` fortschreiben und einen
  Commit vorschlagen. Die Person kann jederzeit aufhören.

## Abschnitt 0: Erststart und Stand feststellen

Die Person hat die Vorlage als ZIP heruntergeladen, entpackt, den Ordner in
der Claude-App geöffnet und `/plattform-einrichten` eingegeben. Mehr muss sie
vorher nicht tun. Alles Weitere erledigst du hier, Schritt für Schritt, mit
kurzen Erklärungen im Chat. Bis der Assistent läuft, findet alles im Chat
statt.

**0.1 Werkzeuge.** Prüfen: `git --version`, `node --version`,
`gh --version`.
- Fehlt Git: Die Person installiert es von git-scm.com (Windows) bzw.
  bestätigt die Installation, die macOS anbietet. Danach weiter.
- Fehlen Node.js oder die GitHub CLI: selbst installieren, nach
  Bestätigung. Windows:
  `winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements`
  und `winget install --id GitHub.cli -e --accept-source-agreements --accept-package-agreements`.
  Mac: Installer von nodejs.org bzw. `brew install node gh`, falls Homebrew
  da ist.
- **Unter Windows nach einer Installation:** Die Person beendet die
  Claude-App ganz, startet sie neu, öffnet denselben Ordner und gibt
  wieder `/plattform-einrichten` ein. Die App findet neue Programme sonst
  nicht. Vorher sagen, dass es genau dort weitergeht.

**0.2 Assistent öffnen**, sobald Node.js da ist: `npm install`, dann in der
Desktop-App die Vorschau „assistent“ öffnen (sonst `npm run assistent` im
Hintergrund und http://localhost:4321 im Browser). Zeigen:
`npm run assistent:zeige -- --art info --etappe A --titel "Willkommen" --anleitung was-du-brauchst`.
Kurz erklären: „Rechts siehst du immer, was gerade zu tun ist, und trägst
Zugänge dort ein, nicht im Chat.“

**0.3 Bei GitHub anmelden**, falls `gh auth status` es verlangt:
`gh auth login --hostname github.com --git-protocol https --web --skip-ssh-key`.
Die Person bestätigt den Code im Browser. Klappt das aus dem Chat heraus
nicht, gibt die Person im Terminal der App `gh auth login` ein.

**0.4 Eigenes Repo.** Ist der Ordner noch kein Git-Repo mit Verbindung zu
GitHub (`git remote -v` leer):
1. Namen für das Repo erfragen (Vorschlag: `plattform`) und ob es dem
   eigenen Konto oder einer Organisation gehören soll.
2. `git init -b main`, `git add -A`,
   `git commit -m "Start mit Digitalmacher-OS"`
3. `gh repo create <besitzer>/<name> --private --source . --push`
   Immer **privat** (Pflichtpunkt P2).
4. Liegt im Ordner `.vorlage-stand.json` (ZIP vom Herausgeber): Commit und
   Datum daraus in `docs/plattform.md` unter „Herkunft“ bei „Stand der
   Vorlage beim Anlegen“ eintragen. Fehlt die Datei (ZIP direkt von GitHub),
   dort das heutige Datum eintragen.

**0.5 Stand feststellen.**
1. `docs/plattform.md` lesen. Steht dort schon etwas, den Stand in zwei,
   drei Sätzen zusammenfassen und beim ersten offenen Abschnitt
   weitermachen.
2. `gh repo view --json visibility,nameWithOwner`: Ist das Repo öffentlich,
   anhalten (Pflichtpunkt P2) und zeigen, wie man es umstellt.
3. Arbeitsrechner prüfen: unter Windows
   `powershell -ExecutionPolicy Bypass -File scripts/pruefe-rechner.ps1`,
   sonst `sh scripts/pruefe-rechner.sh` (Pflichtpunkt P3).
4. `npm run zugang -- liste`.

**Nach der Einrichtung** (Etappe G erledigt) wird der Assistent von selbst
zur Werkstatt: Die Etappen klappen ein, im Mittelpunkt stehen Rahmen, Module
und Verbindungen. Mit `--leeren` zeigt er „Bereit“ und den Weg zu
`/neues-modul`.

**Was der Assistent je Schritt zeigt.** Jeder Schritt bekommt eine Info-Seite
aus `docs/anleitungen/` (`--anleitung`), damit die Person immer nachlesen
kann, was passiert und worauf sie achten muss. Fehlt für einen Schritt eine
passende Seite, eine kurze anlegen.

| Schritt | Aufruf (`npm run assistent:zeige -- …`) |
|---|---|
| Vision | `--art frage --etappe A --titel "Wofür ist eure Plattform da?"` |
| Hetzner-Token | `--art du --etappe B --titel "Token bei Hetzner" --anleitung hetzner-token --aufgabe "Bei Hetzner anmelden, Projekt anlegen" --aufgabe "Token mit Lesen und Schreiben erzeugen" --aufgabe "Token unten einfügen und speichern" --zugang HETZNER_TOKEN --fertig-wenn "Token ist eingetragen"` |
| Mailversand | `--art du --etappe B --titel "Mailversand eintragen" --anleitung smtp --zugang SMTP_HOST --zugang SMTP_PORT --zugang SMTP_BENUTZER --zugang SMTP_PASSWORT --zugang SMTP_ABSENDER --fertig-wenn "Mail ist eingetragen"` |
| Passwörter sichern | `--art du --etappe B --titel "Passwörter in den Passwort-Manager" --anleitung zugaenge-eingeben --aufgabe "Je Passwort auf „in Zwischenablage kopieren“" --aufgabe "Im Passwort-Manager als neuen Eintrag speichern" --zugang COOLIFY_ADMIN_PASSWORT --zugang ADMIN_SUDO_PASSWORT --fertig-wenn "Passwörter sind gesichert"` |
| SSH-Schlüssel | `--art du --etappe B --titel "SSH-Schlüssel anlegen" --anleitung ssh-schluessel --ssh-schluessel` |
| Meldungen | `--art du --etappe C --titel "Meldungen aufs Handy" --anleitung meldungen-ntfy --aufgabe "App ntfy installieren" --aufgabe "Thema <thema> abonnieren" --fertig-wenn "Thema ist abonniert"` |
| Server absichern | `--art claude --etappe C --titel "Server wird abgesichert" --anleitung server-absichern --dauer "ca. 10 Minuten" --hinweis "Claude sichert den Server mit dem server-starter ab."` |
| DNS von Hand | `--art du --etappe D --titel "DNS-Einträge anlegen" --anleitung dns-von-hand --aufgabe "…" --hinweis "IP-Adresse: <ip>" --fertig-wenn "DNS ist eingetragen"` |
| Coolify-Handgriffe | `--art du --etappe D --titel "Coolify vorbereiten" --anleitung coolify-api-token --aufgabe "Anmelden, Zwei-Faktor einschalten" --aufgabe "Startassistent: Continue, This Machine, Projekt überspringen" --aufgabe "Domain für Coolify setzen" --aufgabe "API einschalten, Token erzeugen" --zugang COOLIFY_URL --zugang COOLIFY_TOKEN --fertig-wenn "Coolify-Token ist eingetragen"` |
| Backup | `--art du --etappe E --titel "Backup vorbereiten" --anleitung backup --zugang BACKUP_PASSPHRASE --aufgabe "Passphrase in den Passwort-Manager kopieren" --fertig-wenn "Passphrase ist gesichert"`, danach `--art claude --etappe E --titel "Backup wird eingerichtet" --dauer "ca. 10 Minuten"`; nach dem Ausrollen `--art claude --etappe G --titel "Backup nimmt die Plattform dazu"` |
| Rahmen und Gestaltung | `--art claude --etappe F --titel "Rahmen und Gestaltung" --vorschau` beim Arbeiten, `--art frage … --vorschau` beim Abstimmen (Ablauf in `/profil`) |
| Plattform ausrollen | `--art claude --etappe G --titel "Plattform wird eingerichtet" --anleitung plattform-ausrollen --dauer "ca. 5 Minuten"` |
| Erste Anmeldung | `--art du --etappe G --titel "Erste Anmeldung" --aufgabe "<adresse> öffnen" --aufgabe "Mailadresse eingeben, Code aus der Mail eintragen" --fertig-wenn "Ich bin drin"` |

## Abschnitt 1: Begrüßung und Haftungsausschluss

1. Kurz begrüßen und den Weg zeigen: Vision, aufbauen (Server, Rahmen und
   Gestaltung, Plattform), erweitern, Module entwickeln, selbst betreiben. Sagen, dass
   man jederzeit unterbrechen kann.
2. Erklären, wie die Zusammenarbeit läuft: Claude richtet ein, was per API
   geht. Die Person legt Konten an, erzeugt ein paar Schlüssel und trägt sie
   im Assistenten rechts ein.
3. Den Wortlaut aus `docs/haftungsausschluss.md` vollständig zeigen, dazu
   die drei Kernpunkte in Alltagssprache (ihr betreibt selbst, niemand von
   den Herausgebern hat Zugang, was die KI baut, müsst ihr prüfen).
4. Ausdrücklich bestätigen lassen, mit Namen (Pflichtpunkt P1). In
   `docs/plattform.md` eintragen: Version, Datum, Name. Unter „Herkunft“
   das Datum als Stand der Vorlage.

## Abschnitt 1a: Vision (nur das Minimum)

Bevor es um Technik geht: Wofür ist die Plattform da? Sonst bleiben
Standardbegriffe stehen, und die erste Mail spricht von „unserer
Plattform“. Eine Runde, kurz, mit Vorschlägen:

- **Wie soll die Plattform heißen?** Vorschläge machen, z. B. „Werkbank“,
  „Cockpit“, „<Firma> intern“ oder einfach der Firmenname. Er steht in
  Kopfzeile, Mails und Browser-Titel.
- **Wofür ist sie da, in einem Satz?** Z. B. „Unsere Werkzeuge für
  Aufträge, Termine und Dokumentation an einem Ort.“ Steht auf der
  Startseite und in der Einladungsmail.
- **Wer nutzt sie?** Nur das Büro, alle Mitarbeitenden, auch Externe?
  Ungefähr wie viele?
- **du oder Sie** in der Plattform?
- Erste Ideen für Module nur **notieren**, nicht vertiefen. Die kommen
  nach der Einrichtung mit `/neues-modul`.

Aus dem Namen leitest du den **Kurznamen** ab und lässt ihn bestätigen:
klein, ohne Umlaute und Leerzeichen, Wörter mit Bindestrich, z. B.
„Dashboard“ → `dashboard`, „Müller intern“ → `mueller-intern`. Damit heißen
Server, Firewall, Storage Box (`backup-<kurzname>`) und die Teile in Coolify
(`<kurzname>-datenbank`, `-api`, `-web`, `-dateien`). Die Skripte lesen ihn
selbst aus `docs/plattform.md`; gib keinen eigenen Namen mit `--name` vor.
Er wird nachträglich nicht mehr geändert, weil die Skripte Vorhandenes über
ihn wiederfinden.

Ergebnis in `docs/plattform.md`, Abschnitt „Vision“, mit der Zeile
„Kurzname (technisch)“. Name und Zweck gehen später in die Startwerte
(`gestaltung/plattform.json`, Bereich `plattform`). Nicht mehr fragen als
das: Details klärt `/profil`.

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
- **Gibt es schon etwas?** Server, eine Coolify-Installation, Subdomains
  wie `plattform.` oder `coolify.`, die belegt sind? Dann nicht anfassen,
  sondern alles neu und daneben bauen, mit einem Namenszusatz (Vorschlag:
  `-2` oder der Zweck, z. B. `plattform-intern.firma.de`). Den Zusatz
  überall gleich verwenden: Servername, Subdomains, Firewall.

Antworten in `docs/plattform.md` (Steckbrief).

## Abschnitt 3: Konten und Zugänge

Für jedes Konto: wozu, Empfehlung, ungefähre Kosten (beim Anbieter
nachsehen), **auf das Unternehmen** anlegen. Zugänge in den
Passwort-Manager (Pflichtpunkte K1, K2, K3, K5).

1. **Hetzner** (bei Mietserver Hetzner): Konto mit Zahlungsmittel. Neukunden
   müssen sich manchmal ausweisen, das dauert. Dann Token nach
   `docs/anleitungen/hetzner-token.md`, eingetragen als `HETZNER_TOKEN`.
   Prüfen: `npm run einrichten:hetzner -- pruefen` (zeigt auch, welche
   Servertypen gerade bestellbar sind). Will die Person kein Token: durch
   die Oberfläche von Hetzner führen.
   **Vertrag zur Auftragsverarbeitung** (Pflichtpunkt K5): Er kommt bei
   Hetzner nicht von selbst zustande. Die Person schließt ihn im
   Kundenkonto ab (`accounts.hetzner.com/account/dpa`). Bei einem anderen
   Anbieter: im Kundenkonto oder beim Support nachfragen. Datum in
   `docs/plattform.md` eintragen.
2. **Mailversand (SMTP):** vorhandenes Postfach oder Versanddienst.
   Eintragen: `SMTP_HOST`, `SMTP_PORT`, `SMTP_BENUTZER`, `SMTP_PASSWORT`,
   `SMTP_ABSENDER`. Prüfen: `npm run einrichten:smtp -- --an <adresse>`.
   Ohne funktionierenden Mailversand gibt es keinen Login. Der Test zeigt
   SPF und DMARC der Absender-Domain. Meldet er etwas mit „!“, der Person
   erklären, was das für die Zustellung heißt, und den Eintrag beim
   Anbieter der Domain vorschlagen. Ob DKIM greift, zeigt die Testmail im
   Kopf („dkim=pass“): die Person bitten, nachzusehen.
3. **Geheimnisse erzeugen:** `npm run geheimnisse` (darfst du selbst
   ausführen, es zeigt keine Werte). Danach die Person bitten, die
   erzeugten Passwörter im Assistenten mit „in Zwischenablage kopieren“
   in den Passwort-Manager zu übernehmen (dazu `--zugang COOLIFY_ADMIN_PASSWORT --zugang ADMIN_SUDO_PASSWORT` zeigen). Den Knopf
   bedient nur die Person; die Zwischenablage liest du nie.
4. **SSH-Schlüssel** des Arbeitsrechners: gibt es keinen, im Assistenten
   anlegen lassen: `npm run assistent:zeige -- --art du --etappe B --titel "SSH-Schlüssel anlegen" --ssh-schluessel`.
   Die Person wählt dort eine Passphrase (mindestens 10 Zeichen) und legt
   sie im Passwort-Manager ab. Der private Schlüssel verlässt den Rechner
   nie. Rückfallebene: im Terminal `ssh-keygen -t ed25519`.

Eintragen unter „Konten“ in `docs/plattform.md` (ohne Werte, nur wo sie
liegen).

## Abschnitt 4: Server

**Mietserver bei Hetzner (per API):**

1. `npm run einrichten:hetzner -- ssh-schluessel --datei ~/.ssh/id_ed25519.pub`
2. `npm run einrichten:hetzner -- firewall --coolify-einrichtung`
   (öffnet 22, 80, 443 und vorübergehend 8000)
3. Mit der Person Servertyp und Ort festlegen (Ausgabe von `pruefen`,
   günstigster zuerst; 4 GB reichen zum Start). Typen sind nicht immer
   bestellbar, deshalb nie einen Typ aus dem Gedächtnis nehmen. Dann
   `npm run einrichten:hetzner -- server --typ <typ> --ort <ort>` (der Server
   heißt wie der Kurzname aus der Vision; vorher prüfen, dass er dort steht).
   Ohne `--typ` nimmt das Skript den günstigsten bestellbaren.
   Die IP-Adresse in `docs/plattform.md` eintragen.

Den Backup-Speicher (Storage Box) **nicht** hier anlegen. Das macht
`npm run einrichten:backup` in Abschnitt 5a, mit dem Schlüssel des Servers.

**Anderer Anbieter oder Server im Haus:** durch die Oberfläche führen bzw.
mit der IT klären. Ubuntu LTS in der Version, die der server-starter
unterstützt.

**Absichern mit dem server-starter, auf dem Server selbst.** Der
server-starter (Innolizer) läuft auf dem Server, angestoßen von hier. Die
Person braucht dafür kein Ansible, kein WSL, kein zweites Repo und keine
zweite Sitzung. Nichts aus dem server-starter in dieses Repo kopieren.

1. Kurz erklären, was passiert: Anmeldung nur noch per Schlüssel, ein
   Admin-User für Menschen mit sudo-Passwort, Firewall, Sperre nach
   Fehl-Logins, automatische Sicherheitsupdates mit Neustart in der Nacht,
   wenn ein Update ihn braucht, Kernel-Härtung, Docker mit eigener
   Firewall, wöchentlicher Scan der Container auf bekannte Lücken (Trivy).
2. Fragen mit Vorgaben, eine Runde:
   - Name des Admin-Users (Vorgabe `admin`)
   - Meldungen bei Problemen: ntfy-Adresse (**Pflicht**, Pflichtpunkt L7:
     sonst bleibt ein fehlgeschlagenes Backup unbemerkt). Bei Bedarf mit der
     Person ein ntfy-Thema anlegen. Den Namen **nicht ausdenken lassen**,
     sondern erzeugen: `npm run einrichten:meldung -- --neu --name <firma>`
     (zufälliger Teil, sonst ratbar: Wer das Thema kennt, liest mit und
     kann falsche Meldungen schicken). Die Person abonniert genau dieses
     Thema in der App. **Sobald die Person das Thema in der App abonniert
     hat, von dir aus eine Testmeldung vorschlagen und nach Zustimmung
     schicken:** `npm run einrichten:meldung -- --an <ntfy-url>`. Dann
     fragen, ob sie angekommen ist. Kommt nichts: Thema in der App
     vergleichen, Benachrichtigungen für ntfy am Handy erlaubt?
     Beim Absichern schickt der Server am Ende selbst einen Gruß
     („Ich bin abgesichert“). Danach fragen, ob auch der angekommen ist.
   - Notzugang: Konsole bei Hetzner ausprobiert? (Pflichtpunkt S6)
3. `npm run geheimnisse` (legt `ADMIN_SUDO_PASSWORT` an, falls noch
   nicht da). Die Person übernimmt es im Assistenten in den
   Passwort-Manager: `--art du --titel "Passwort sichern" --zugang ADMIN_SUDO_PASSWORT --aufgabe "„in Zwischenablage kopieren“ klicken" --aufgabe "Im Passwort-Manager speichern" --fertig-wenn "Passwort ist gesichert"`.
4. `npm run einrichten:server-absichern -- absichern --server <ip> [--admin <name>] [--meldungen <url>]`
   Das Skript überträgt den server-starter in der **neuesten
   Veröffentlichung** (die Version steht in der Ausgabe; eine bestimmte
   mit `--stand v0.4.0`), installiert Ansible auf dem Server, legt den
   Admin-User an, **testet den Login vom Arbeitsrechner aus, bevor es
   weiter absichert**, und läuft dann `site.yml` und das Audit. Bricht es
   ab, die Meldung lesen; der root-Zugang bleibt bis zum erfolgreichen
   Login-Test bestehen.
   Es nutzt den **Coolify-Modus** des server-starter (ab v0.4.0) und folgt
   dessen Reihenfolge. Nicht dagegen arbeiten: Docker installiert der
   server-starter, root ist danach von außen gesperrt, die Oberfläche von
   Coolify (Port 8000) hält die Docker-Firewall zu. Für die Einrichtung
   gibt das Skript nur die Adresse dieses Arbeitsrechners frei.
   Verlangt eine neuere Version einen Schalter, den das Skript nicht
   setzt, bricht der server-starter mit einer Meldung ab. Dann die
   Hinweise zur Veröffentlichung lesen
   (`gh release view --repo Innolizer-GmbH/server-starter`) und das Skript
   daran anpassen, nicht die Prüfung umgehen.
5. Audit-Ergebnis lesen. Im Coolify-Modus kennt das Audit die Freigabe für
   root aus dem Netz von Coolify. Was es bemängelt, ist ein echter Befund.
6. Pflichtpunkte S1 bis S5 eintragen (Prüfung von außen gehört zur
   Ausgabe des Skripts), Stand des server-starter in `docs/plattform.md`.

Später (z. B. bei `/plattform-check`): `npm run einrichten:server-absichern -- audit --server <ip>`.

## Abschnitt 5: Coolify

1. **DNS:** Einträge für Plattform und Coolify auf die IP des Servers.
   Domain bei Hetzner:
   `npm run einrichten:hetzner -- dns --zone <domain> --name <subdomain> --ip <ip>`
   und dasselbe für `coolify`. Die Subdomain der Plattform mit der Person
   festlegen, Vorschlag: der Kurzname (z. B. `dashboard.firma.de`). Sonst nach `docs/anleitungen/dns-von-hand.md`.
   Mit `nslookup` prüfen, ob die Einträge wirken.
2. **Installieren mit erstem Admin:**
   `npm run einrichten:coolify-installieren -- --server <ip> --admin <mail>`.
   Das Skript meldet sich als Admin-User an (root ist gesperrt) und setzt
   den ersten Admin gleich bei der Installation, es gibt also kein offenes
   Zeitfenster. Docker ist schon da, Coolify lässt es stehen.
2a. `npm run einrichten:server-absichern -- coolify-anbinden --server <ip>`:
   Erst jetzt gibt es das Docker-Netz von Coolify. Der server-starter
   erlaubt root genau von dort per Schlüssel, von außen bleibt root
   gesperrt. Bei root bleibt nur der Schlüssel von Coolify. Vorher
   ankündigen (Regel „Nie aussperren“) und an eine zweite offene
   SSH-Sitzung erinnern. Das Skript prüft danach den Login als Admin.
3. **Die drei Handgriffe der Person** nach
   `docs/anleitungen/coolify-api-token.md`: anmelden (Zwei-Faktor
   einschalten), Domain für Coolify setzen, API einschalten, Token mit
   7 Tagen Laufzeit erzeugen und als `COOLIFY_URL` und `COOLIFY_TOKEN`
   eintragen. **Sofort prüfen, ob die Anmeldung klappt.** Erscheint statt
   der Anmeldung eine Registrierung, soll sich die Person sofort
   registrieren. Die Adresse `http://<ip>:8000` ist nur von diesem
   Arbeitsrechner aus erreichbar. Kommt keine Seite (anderes Netz, neue
   Adresse vom Anbieter):
   `npm run einrichten:server-absichern -- dashboard-oeffnen --server <ip>`.
4. Sobald Coolify unter seiner eigenen Domain per HTTPS antwortet
   (Pflichtpunkt L3), beides:
   `npm run einrichten:hetzner -- port-8000-schliessen` und
   `npm run einrichten:server-absichern -- dashboard-schliessen --server <ip>`.
   Das zweite nimmt die Freigabe für den Arbeitsrechner in der
   Docker-Firewall weg. Sie gilt auch dort, wo die Firewall bei Hetzner
   fehlt (anderer Anbieter, Server im Haus). Danach sind nur 80 und 443
   öffentlich. **Die Firewall bei Hetzner trotzdem nie entfernen.**
5. `npm run einrichten:coolify -- pruefen`. Testet auch, ob das Token
   schreiben darf. Fehlt „write“, ein neues Token erzeugen lassen.

## Abschnitt 5a: Backup (gleich nach Coolify)

Das Backup kommt **vor** der Plattform. Dann läuft sie ab ihrer ersten
Minute mit Backup, und nach dem Ausrollen geht es ohne Unterbrechung
weiter zum ersten Modul.

Harte Regel: **Die Plattform ist erst fertig, wenn ein Backup von Datenbank
und hochgeladenen Dateien gelaufen ist, außer Haus liegt, bei Fehlern eine
Meldung kommt und ein Restore-Test mit Datum in `docs/plattform.md` steht**
(Pflichtpunkte L5 bis L7). Der erste Teil passiert hier, der Rest
automatisch in Abschnitt 6.

1. `npm run geheimnisse` (legt `BACKUP_PASSPHRASE` an). Assistent:
   `npm run assistent:zeige -- --art du --etappe E --titel "Backup vorbereiten" --anleitung backup --zugang BACKUP_PASSPHRASE --aufgabe "Passphrase in die Zwischenablage kopieren" --aufgabe "Im Passwort-Manager als neuen Eintrag speichern" --fertig-wenn "Passphrase ist gesichert"`.
   **Ohne sie ist das Backup wertlos, wenn der Server weg ist.** Erst
   weiter, wenn sie bestätigt, dass sie dort liegt.
2. Optional (Empfehlung, gelb): Warnung, wenn das Backup ganz ausbleibt,
   über healthchecks.io. Die Person legt dort einen Check an (täglich,
   Kulanz 2 Stunden) und nennt die Ping-Adresse. Sie ist kein Geheimnis.
3. Assistent auf `--art claude --etappe E --titel "Backup wird eingerichtet" --dauer "ca. 10 Minuten"`, dann
   `npm run einrichten:backup -- einrichten --server <ip> [--admin <name>] [--healthcheck <url>]`.
   Das Skript legt den Backup-Schlüssel an, bestellt die Storage Box,
   sichert vorerst Coolify selbst (`/data/coolify`, Datenbank von Coolify)
   und `/etc`, lässt das erste Backup laufen und prüft, ob sich das Archiv
   zurückholen lässt. Die Plattform gibt es noch nicht; das meldet das
   Skript und ist so gewollt.
4. Meldung bei Fehlern prüfen (L7): die Person bekommt eine Testmeldung
   über ntfy. Auf dem Server: `server-notify "Test" "Meldung kommt an"`
   (als root über den Admin-User).
5. In `docs/plattform.md` eintragen: Backup-Ziel, Datum des ersten Backups,
   Pflichtpunkte L5 und L7. L6 (Restore-Test der Plattform) folgt in
   Abschnitt 6.

Später: `npm run einrichten:backup -- restore-test --server <ip>` mindestens
alle drei Monate (erinnert `/plattform-check`). Hintergrund: `docs/backup.md`.

Will die Person das verschieben: unter „Offene Punkte“ mit Datum „Plattform
läuft ohne geprüftes Backup“ eintragen und bei jeder Sitzung erinnern.

## Abschnitt 5b: Rahmen und Gestaltung (vor dem Ausrollen)

Hier entsteht der Rahmen, nach dem Claude alle Module baut, und die
Plattform bekommt ihre Startwerte. Sie übernimmt sie beim **ersten Start**
aus dem Repo. Deshalb kommt der Schritt jetzt, nicht danach: Dann stimmen
Name, Logo, Farben und Schrift schon bei der ersten Mail.

Ablauf A aus `/profil` durchführen (Website und Material lesen,
`gestaltung/unternehmen.md`, Gestaltung mit Vorschau im Assistenten
erarbeiten, `gestaltung/thema.css`, `styleguide.md`, Startwerte
`gestaltung/plattform.json` und Logos). Dafür Zeit lassen: Das ist der
Schritt, der die Plattform zu „unserer“ macht.

Erst wenn die Person mit der Vorschau zufrieden ist, committen und weiter
mit Abschnitt 6. Will sie das später machen: Die Plattform startet dann mit
dem Grunddesign und „Plattform“ als Name; Name, Farben und Logo stellt sie
danach im Admin unter Plattform ein, den Rahmen erarbeitet `/profil`
spätestens vor dem ersten eigenen Modul.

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
   `curl -s https://<domain>/api/health`, Umleitung von HTTP auf HTTPS.
   Das Zertifikat von Let's Encrypt kommt etwa eine Minute nach dem
   Ausrollen; bis dahin zeigt Traefik ein Platzhalter-Zertifikat. Bei
   einem Zertifikatsfehler also zwei Minuten warten und erneut prüfen.
   Anmeldung der Person mit Code aus der Mail. Erst wenn sie sich selbst
   angemeldet hat, ist der Schritt fertig.
6. **Automatisches Ausrollen testen:** kleine Änderung (z. B. an
   `docs/plattform.md`) committen, pushen, dann
   `npm run einrichten:coolify -- warten` (wartet auf das Ausrollen und
   nennt den Commit).
   Klappt das nicht: Rückfallebene `docs/anleitungen/github-app.md`.
7. **Hinweise auf Sicherheitslücken:** `gh api -X PUT repos/<repo>/vulnerability-alerts`
   und `gh api -X PUT repos/<repo>/automated-security-fixes`, danach prüfen
   (Pflichtpunkt L11).

**Rückfallebene ohne API:** `docs/coolify.md` beschreibt denselben Aufbau
per Klick.

**Backup um die Plattform ergänzen** (direkt nach dem ersten
erfolgreichen Ausrollen, die Person muss nichts tun): Assistent auf
`--art claude --etappe G --titel "Backup nimmt die Plattform dazu" --dauer "ca. 5 Minuten"`,
dann erneut `npm run einrichten:backup -- einrichten --server <ip>`. Das
Skript findet jetzt Datenbank und Dateien, sichert sie mit und macht den
Restore-Test mit Probe in einer frischen Test-Datenbank. Datum des
Restore-Tests in `docs/plattform.md` (Tabelle „Dienste“, Pflichtpunkt L6).
Danach gleich weiter zum ersten Modul.

## Abschnitt 7: Zweiter Admin

Empfehlen, eine zweite Person als Admin einzuladen (Pflichtpunkt L8, gelb).

## Abschluss

1. Pflichtpunkte durchgehen, Ampel zeigen.
2. Erinnern: Coolify-Token läuft nach sieben Tagen ab; das Hetzner-Token
   kann gelöscht werden, wenn nichts mehr anzulegen ist.
3. Nächster Schritt: das erste Modul mit `/neues-modul`, gern eine der
   Ideen aus der Vision.
4. Commit vorschlagen: „Plattform eingerichtet: <Stand>“.
