# Digitalmacher-OS

Deine eigene, sichere Plattform für Werkzeuge, die du mit KI-Unterstützung
selbst baust. Ein Login für dein Team, ein Erscheinungsbild, ein Profil
deines Unternehmens, das jedes Werkzeug kennt. Jedes neue Werkzeug wird ein
Modul in derselben Plattform und keine neue Insel.

Die Plattform läuft auf deinem eigenen Server, unter deiner Domain, mit
deinen Konten. Du baust sie mit der Claude-App Schritt für Schritt auf. Claude
fragt nach, empfiehlt, richtet ein und prüft nach jedem Schritt, ob er
wirklich funktioniert.

> **Stand:** Vorabversion für die Erprobung. Noch nicht für den produktiven
> Einsatz freigegeben.

## Start hier

1. **Arbeitsrechner vorbereiten.** Anleitung für Windows und Mac:
   [docs/00-bevor-du-startest.md](docs/00-bevor-du-startest.md). Das
   Prüfskript meldet, was noch fehlt.
2. **Eigenes Repo anlegen.** Auf GitHub oben rechts „Use this template“ →
   „Create a new repository“, Sichtbarkeit **Private**. Dann dein neues Repo
   auf den Arbeitsrechner klonen.
3. **In der Claude-App öffnen:** Bereich **Code** → **Local** → **Open
   folder…** → Ordner deines Repos. Im Chat eingeben:
   `/plattform-einrichten`. Rechts öffnet sich der Einrichtungs-Assistent
   und zeigt bei jedem Schritt, was zu tun ist.

Du kannst jederzeit aufhören. Die nächste Sitzung macht dort weiter, wo du
aufgehört hast. Mit `/wo-stehe-ich` siehst du jederzeit, was erledigt ist
und was als Nächstes kommt.

## Der Weg

| Schritt | Was passiert | Skill |
|---|---|---|
| 0 Vorbereiten | Arbeitsrechner, GitHub-Konto, eigenes Repo | Anleitung |
| 1 Planen | Haftungsausschluss bestätigen, Mietserver oder Server im Haus, Konten anlegen | `/plattform-einrichten` |
| 2 Server | Server absichern, Backup einrichten, Restore testen (mit dem [server-starter](https://github.com/Innolizer-GmbH/server-starter)) | `/plattform-einrichten` |
| 3 Plattform | Coolify, Datenbank, Domain, Zertifikat, erster Admin | `/plattform-einrichten` |
| 4 Profil | Website einlesen, Vorschläge prüfen, Profil füllen | `/profil` |
| Erweitern | z. B. Anmeldung mit dem Firmenkonto, Anbindung an vorhandene Systeme | auf Wunsch |
| 5 Module | eigene Werkzeuge bauen | `/neues-modul` |
| danach | selbst betreiben: prüfen, Neuerungen umsetzen, wachsen | `/plattform-check`, `/neuerungen` |

**Das Hirn bleibt an.** Schreibst du nur „bau ein Datenschutz-Modul“,
bekommst du ein beliebiges Ergebnis. Erklärst du eine Minute lang, was du
erreichen willst, was dir wichtig ist und welche Voraussetzungen gelten,
bekommst du ein gutes Modul.

## Skills

| Skill | Wofür |
|---|---|
| `/plattform-einrichten` | Schritte 1–3: Haftungsausschluss, Konten, Server, Coolify, Domain, erster Admin |
| `/profil` | Unternehmensprofil aus der Website befüllen und pflegen |
| `/neues-modul` | aus einer Idee ein Modul bauen |
| `/modul-pruefen` | ein Modul gegen Modulvertrag und UI-Regeln prüfen |
| `/modul-entsperren` | ein gesperrtes Modul für eine Änderung freigeben und danach wieder sperren |
| `/modul-teilen` | ein Modul als Beschreibung exportieren, damit andere es nachbauen können |
| `/plattform-check` | läuft alles, ist das Backup frisch, sind Sicherheitshinweise offen? |
| `/neuerungen` | Verbesserungen und Sicherheitshinweise lesen, abgleichen und umsetzen |
| `/wo-stehe-ich` | Stand lesen und sagen, was als Nächstes kommt |
| `/fortschritt` | optional: Panel neben dem Chat mit Schritten, offenen Pflichtpunkten und Sicherheitshinweisen, z. B. für die Arbeit im Terminal. Öffnet sich nur auf Wunsch |

## Aufbau

```
kern/            Plattform-Kern: Login, Rollen, Freigaben, Profil, Admin, UI-Bausteine
  api/           Backend (NestJS, PostgreSQL über Prisma)
  web/           Frontend (React mit Vite)
module/          deine Module, eines je Ordner
  _vorlage/      Gerüst, aus dem /neues-modul neue Module erzeugt
docs/            Anleitungen und das Gedächtnis deiner Installation (plattform.md)
neuerungen/      Beschreibungen von Verbesserungen und Sicherheitshinweisen
scripts/         Prüfskripte und Hilfen
.claude/skills/  die Skills, die dich führen
```

Anleitungen für die Handgriffe, die du selbst machst (Zugänge eingeben,
Token erzeugen, DNS): [docs/anleitungen/](docs/anleitungen/).

Mehr zu den Regeln: [Modulvertrag](docs/modulvertrag.md),
[UI-Regeln](docs/ui-regeln.md), [Pflichtpunkte](docs/pflichtpunkte.md).

## Wem was gehört

Nach „Use this template“ gehört dein Repo ganz dir, auch der Kern. Es gibt
keine Updates, die von außen eingespielt werden. Verbesserungen und
Sicherheitshinweise erscheinen als Beschreibungen im Ordner
[neuerungen/](neuerungen/) dieser Vorlage. `/neuerungen` liest sie, gleicht
sie mit deinem Stand ab und setzt sie nach deiner Bestätigung um.

Deine Installation meldet nichts an die Herausgeber. Es gibt keine
Registrierung und keine Nutzungsdaten.

## Hilfe

Digitalmacher-OS ist so gebaut, dass du es allein schaffst. Wenn du Hilfe
brauchst, die über die Anleitung hinausgeht, findest du Dienstleister aus
der Region im [AgenturFinder des Digitalisierungszentrums](https://www.dz-uab.de).
Das ist eine Empfehlung, kein Supportversprechen.

## Herausgeber

Herausgegeben vom Digitalisierungszentrum Ulm | Alb-Donau | Biberach | Neu-Ulm
([www.dz-uab.de](https://www.dz-uab.de)), mit freundlicher Unterstützung der
Innolizer GmbH. Die Server- und Sicherheitsschicht kommt aus dem
[server-starter](https://github.com/Innolizer-GmbH/server-starter).

## Haftungsausschluss

**Digitalmacher-OS wird ohne Gewähr bereitgestellt.** Die Herausgeber und
Mitwirkenden stellen ausschließlich Vorlage, Dokumentation und Anleitungen
bereit. Sie betreiben keine Infrastruktur für dich, erhalten keinen Zugang zu
deinen Systemen oder Daten und übernehmen keinen Support mit zugesicherten
Reaktionszeiten.

**Du bist für deine Installation selbst verantwortlich**, insbesondere für
Betrieb, Sicherheit, Updates, Datensicherung, Datenschutz (einschließlich
Verträgen zur Auftragsverarbeitung mit Hosting-, Mail- und KI-Anbietern),
arbeitsrechtliche Pflichten (z. B. Mitbestimmung), Barrierefreiheit sowie für
alle mit KI-Unterstützung erstellten Inhalte und Programme. Das gilt auch für
die Aufträge an die KI: Was sie baut, hängt davon ab, was du ihr sagst. Mit KI
erzeugter Code kann Fehler und Sicherheitslücken enthalten und muss vor dem
Einsatz geprüft werden.

Verträge, Kosten und Bedingungen von Drittanbietern (Server, Domain,
Mailversand, KI) liegen allein bei dir. Es besteht kein Anspruch auf
Weiterentwicklung, Neuerungen oder Fortbestand von Digitalmacher-OS.

Es gelten die Bedingungen der beiliegenden [Lizenz](LICENSE). Die Nutzung
begründet kein Auftrags-, Beratungs- oder Dienstleistungsverhältnis mit den
Herausgebern oder Mitwirkenden. Den versionierten Wortlaut, den du beim Start
bestätigst, findest du in [docs/haftungsausschluss.md](docs/haftungsausschluss.md).
