# Digitalmacher-OS

Deine eigene, sichere Plattform für Werkzeuge, die du mit KI-Unterstützung
selbst baust. Ein Login für dein Team, ein Erscheinungsbild und ein
Rahmen, nach dem jedes Werkzeug gebaut wird. Jedes neue Werkzeug wird ein
Modul in derselben Plattform und keine neue Insel.

Die Plattform läuft auf deinem eigenen Server, unter deiner Domain, mit
deinen Konten. Du baust sie mit der Claude-App Schritt für Schritt auf. Claude
fragt nach, empfiehlt, richtet ein und prüft nach jedem Schritt, ob er
wirklich funktioniert.

> **Stand:** Digitalmacher-OS ist jung. Es ist eine frei verfügbare Vorlage
> mit Anleitung und kein fertiges Softwareprodukt: ein Gerüst, das dein
> Unternehmen selbst füllt und selbst prüft. Wir freuen uns über
> Rückmeldungen, damit die Vorlage besser wird.

## Start hier

1. **Installieren:** Claude-App (unter Windows dazu Git).
2. **Vorlage herunterladen:** oben **Code → Download ZIP**, entpacken, z. B.
   nach `Dokumente\plattform`.
3. **Starten:** den Ordner in der Claude-App öffnen (Code → Local → Open
   folder) und eingeben: `/plattform-einrichten`

Claude installiert, was fehlt, legt dein eigenes, privates Repo bei GitHub
an und öffnet rechts den Einrichtungs-Assistenten. Ausführlich:
[docs/00-bevor-du-startest.md](docs/00-bevor-du-startest.md).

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
| 4 Rahmen | Website einlesen, Unternehmen, Ton und Gestaltung festhalten | `/profil` |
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
kern/            Plattform-Kern: Login, Rollen, Freigaben, Einstellungen, Admin, UI-Bausteine
  api/           Backend (NestJS, PostgreSQL über Prisma)
  web/           Frontend (React mit Vite)
module/          deine Module, eines je Ordner
  _vorlage/      Gerüst, aus dem /neues-modul neue Module erzeugt
docs/            Anleitungen und das Gedächtnis deiner Installation (plattform.md)
gestaltung/      der Rahmen für Module: Unternehmen, Styleguide, Thema, Startwerte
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
([digitalisierungszentrum-uab.de](https://digitalisierungszentrum-uab.de/)).
Die Server- und Sicherheitsschicht kommt aus dem
[server-starter](https://github.com/Innolizer-GmbH/server-starter) der
Innolizer GmbH.

## Dank

Digitalmacher-OS ist nicht allein entstanden. Es gibt die Vorlage, weil
Menschen und Unternehmen ihre Erfahrungen teilen, offen über Fehler sprechen
und gemeinsam weiterkommen wollen. Dieser Austausch im Netzwerk des
Digitalisierungszentrums ist die eigentliche Grundlage für dieses Projekt.

Die Idee stammt aus der eigenen Plattform des DZ, auf der wir viele
nützliche Werkzeuge für unsere tägliche Arbeit gebaut haben. Die Absicherung
der Server bringt der server-starter mit, den die Innolizer GmbH offen zur
Verfügung stellt. Und jeder Testlauf mit Unternehmen hat die Vorlage
verbessert. Deshalb geben wir Digitalmacher-OS offen weiter: Was hier
entsteht, soll allen in der Region zugutekommen.

Mein Dank gilt den Mitgliedern unseres Fachbeirats, Matthias Rink (Innolizer
GmbH) und Sebastian Almer, für die Begleitung. Ebenso danke ich allen, die
Testläufe gemacht, Rückmeldungen gegeben und Ideen eingebracht haben.

Möglich ist das alles auch durch das Digitalisierungszentrum selbst: getragen
vom Verein Digitalisierungsregion Ulm | Alb-Donau | Biberach | Neu-Ulm e.V.
und seinen Mitgliedern, gefördert vom Ministerium für Wirtschaft, Handwerk
und Tourismus Baden-Württemberg. Für diese Offenheit, den Austausch und
diesen Rahmen bin ich als Leiter des DZ sehr dankbar.

Alexander Nikolaus, Leiter des Digitalisierungszentrums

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
