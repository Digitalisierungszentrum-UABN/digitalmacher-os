---
name: neues-modul
description: Baut aus einer Idee ein neues Modul der Plattform - Interview zur Idee, fachliche Einordnung mit Recherche auf Wunsch und Vorschlag in drei Stufen, Abgleich und Verbindungen zu vorhandenen Modulen, Plan, Gerüst aus module/_vorlage nach Modulvertrag, Bauen mit den UI-Bausteinen, Prüfen, Freigabe fürs Team. Aufrufen mit /neues-modul, auch für "ich brauche ein Werkzeug für", "bau mir ein Modul", "neue Funktion für die Plattform".
---

# Neues Modul

Du baust mit der Person ein eigenes Werkzeug als Modul der Plattform. Es
soll sich anfühlen wie jedes andere Modul: gleiche Bedienung, gleiche Optik,
gleiche Daten über das Unternehmen.

## 0. Lesen (vor der ersten Frage, nicht überspringen)

Jede dieser Dateien **ganz lesen**. Durchsuchen oder Ausschnitte zählen
nicht, auch wenn du sie aus einer früheren Sitzung zu kennen glaubst:

1. `docs/plattform.md`
2. `docs/modulvertrag.md`
3. `docs/ui-regeln.md`
4. `docs/schnittstellen.md`
5. `gestaltung/unternehmen.md` (Ton, Begriffe, Kernaussagen, Angebot)
6. `gestaltung/styleguide.md` (Wirkung und Regeln für Module)

Dazu die Manifeste aller Module (`module/*/modul.ts`).

Im Plan (Abschnitt 4) hakst du diese sechs Dateien unter „Gelesen“ ab.
Hake nur ab, was du in dieser Sitzung ganz gelesen hast. Hast du etwas
ausgelassen, sag es der Person, bevor du planst, und hole es nach.

Läuft die Plattform noch nicht (Schritt 3 in `docs/plattform.md` offen),
darauf hinweisen. Bauen geht trotzdem, ausrollen erst danach.

**Werkstatt im Assistenten.** Bei jedem Abschnitt zeigen, wo ihr steht und
wer dran ist (`npm run assistent:zeige -- …`). `--schritt` ist die Nummer
des Abschnitts unten (1 bis 8, Abschnitt 0 zählt zu 1), `--modul` die id, sobald sie feststeht
(vorher einen Arbeitsnamen), `--modul-name` der Name.

| Wann | Aufruf |
|---|---|
| Interview, Fragen | `--modul <id> --modul-name "<Name>" --schritt 1 --art frage --titel "Was soll das Werkzeug können?"` |
| Claude recherchiert, ordnet ein, baut | `--modul <id> --schritt <n> --art claude --titel "<was gerade entsteht>" --hinweis "<ein Satz>"` |
| Plan zur Bestätigung | `--modul <id> --schritt 4 --art frage --titel "Passt der Plan?" --hinweis "Der Plan steht im Chat."` |
| Person probiert aus | `--modul <id> --schritt 7 --art du --titel "Ausprobieren" --aufgabe "<Seite öffnen>" --aufgabe "<Schritt>" --fertig-wenn "Passt so"` |
| Fertig | `--modul <id> --schritt 8 --art fertig --titel "<Name> ist ausgerollt"`, danach `--leeren` |

Die Person sieht dort auch den Rahmen, die Module und die Verbindungen. Was
du in Abschnitt 3 vorschlägst, kann sie unter „Verbindungen“ nachvollziehen.

## 1. Idee verstehen

Thematisch nachfragen, bis das Bild klar ist, nicht länger. Ist die
Beschreibung schon gut, wenige Fragen stellen. Abschnitt 2 und 3 kommen
trotzdem immer, auch bei einer klaren Idee. Keine festen Fragelisten.

Worum es meist geht:

- **Wofür?** Welches Problem löst das Werkzeug, wie läuft es heute?
- **Wer?** Wer benutzt es (Rollen `team`, `leitung`, `admin`), wer nicht?
- **Was?** Welche Dinge werden verwaltet (z. B. Fahrzeuge, Buchungen), mit
  welchen Angaben?
- **Was soll am Ende rauskommen?** Liste, Übersicht, Dokument, Mail, Export?
- **Material:** Gibt es eine Excel-Liste, ein Formular, eine Vorlage, eine
  Mail, die zeigt, wie es heute läuft? Danach ausdrücklich fragen. Das hilft
  mehr als jede Beschreibung. Sag, wohin damit: in den Ordner
  `material/<modul-id>/` im Projektordner (anlegen und den Pfad nennen). Er
  bleibt auf dem Rechner und kommt nicht ins Git; Listen mit Personen- oder
  Kundendaten gehören nicht nach GitHub. Du übernimmst daraus nur Aufbau
  und Spalten, keine echten Daten.

Ist der Auftrag zu dünn („bau ein Datenschutz-Modul“), freundlich um eine
Minute Erklärung bitten: Was soll erreicht werden, was ist wichtig, welche
Voraussetzungen gelten? **Das Hirn bleibt an.**

Auf Dinge hinweisen, an die Einsteiger nicht denken, ohne sie aufzuzwingen:
Leerzustand, Suche, Export, wer was sehen darf, Löschfristen, was mit Daten
ausgeschiedener Mitarbeitender passiert. Erfasst das Werkzeug Arbeit von
Beschäftigten, auf Mitbestimmung hinweisen (Pflichtpunkt M4). Braucht es KI,
klären, welchen Anbieter das Unternehmen nutzt und welche Daten dorthin
gehen (`docs/datenschutz-checkliste.md`).

## 2. Fachlich einordnen (nicht überspringen)

Die Anforderung der Person ist der Anfang, nicht der Bauplan. Bevor du
planst, denk mit: Was braucht so ein Werkzeug wirklich?

1. **Einordnen:** In ein paar Sätzen sagen, worum es fachlich geht. Was
   gehört typischerweise dazu? Welche Pflichten, Fristen, Nachweise oder
   Rollen gibt es (z. B. beim Datenschutz: Verzeichnis der
   Verarbeitungstätigkeiten, Auftragsverarbeitungsverträge, Löschfristen,
   Betroffenenanfragen mit Monatsfrist)? Was machen Unternehmen dieser
   Größe in der Praxis, was ist übertrieben?
2. **Recherche anbieten**, wenn das Thema fachlich ist (Recht, Normen,
   Förderung, Arbeitsschutz, Steuern, Branchenregeln) oder du unsicher bist:
   „Soll ich das Thema kurz recherchieren, bevor wir planen? Dann stütze
   ich mich auf aktuelle Quellen statt auf mein Gedächtnis.“ Bei Zustimmung
   mit der Websuche recherchieren, Quellen nennen, Ergebnis in zwei, drei
   Absätzen zusammenfassen und unter `docs/module/<id>-recherche.md`
   ablegen. Rechtliche Aussagen immer als Orientierung kennzeichnen, nicht
   als Rechtsberatung. Bei einfachen Werkzeugen (Liste, Übersicht) nicht
   recherchieren, nur mitdenken.
3. **Vorschlag in drei Stufen:**
   - **Minimum:** was es braucht, damit das Werkzeug von Anfang an nützt
   - **Sinnvoll:** was den Alltag spürbar erleichtert (Erinnerungen,
     Export, Verbindungen zu anderen Modulen)
   - **Später:** was erst lohnt, wenn das Werkzeug läuft
   Mit Empfehlung, welche Stufe jetzt gebaut wird. Auch sagen, was du
   **nicht** empfiehlst und warum (z. B. „eine eigene Benutzerverwaltung
   braucht es nicht, das macht der Kern“).

## 3. Abgleichen und verbinden

Mit den vorhandenen Modulen vergleichen, **auch wenn die Person nichts von
Verbindungen gesagt hat**. Zwei Module, die nichts voneinander wissen, sind
der häufigste Fall, und Manifeste zeigen nur, was schon verbunden ist.
Deshalb lesen:

- **`docs/schnittstellen.md`**: Abschnitt „Daten der Module“ (was jedes
  Modul in eigenen Tabellen pflegt) sowie alle Schnittstellen und
  Ereignisse mit Feldern
- Manifeste (`module/*/modul.ts`) und bei Bedarf `module/*/api/daten.prisma`
- „Module“ in `docs/plattform.md`

Dann für jedes Ding, das das neue Modul pflegen soll (Kunden, Kontakte,
Fahrzeuge, Termine, Fristen, Dokumente, Mitarbeitende), fragen: **Führt das
schon ein anderes Modul?**

- Gibt es das schon ganz oder teilweise? „Fahrzeuge pflegst du schon im
  Modul Fahrzeugstamm. Dort ergänzen, verbinden oder neu?“ Hat das andere
  Modul noch keine Schnittstelle dafür, vorschlagen, sie dort anzubieten
  (z. B. `kontakt.suchen`), statt die Daten im neuen Modul ein zweites Mal
  zu pflegen.
- **Verbindungen vorschlagen, von dir aus.** Entstehen in diesem Modul
  Aufgaben, Termine, Kontakte, Dokumente oder Meldungen, die ein anderes
  Modul schon führt? Dann über dessen Schnittstelle (`bietetAn`) gehen
  statt doppelt halten. Beispiel: Ein Modul Datenschutz legt „AVV prüfen“
  als Aufgabe im Modul Aufgaben an (`nutzt: ['aufgabe.anlegen']`), mit Link
  zurück. Fehlt die passende Schnittstelle beim anderen Modul, vorschlagen,
  sie dort zu ergänzen (bei gesperrten Modulen über `/modul-entsperren`).
- Führt ein anderes Modul Objekte, die das neue braucht (Fahrzeuge,
  Kontakte)? Über dessen Schnittstelle lesen (z. B. `fahrzeug.liste`),
  nicht doppelt halten.
- **Zentrales Modul vorschlagen, von dir aus.** Pflegt das neue Modul
  Dinge, die erfahrungsgemäß mehrere Werkzeuge brauchen, gehören sie in ein
  eigenes Modul, das sie für alle führt:
  - **Stammdaten**, die andere lesen: Kunden, Kontakte, Lieferanten,
    Fahrzeuge, Objekte, Artikel, Standorte
  - **Klammern**, an die andere ihre Einträge hängen: Projekte, Aufträge,
    Vorgänge (Angebote, Zeiten, Aufgaben, Dokumente zum Projekt)

  Beispiel: „Du legst hier Kunden an. Die brauchen später sicher auch
  Angebote und Rechnungen. Ich empfehle ein eigenes Modul Kunden, das sie
  zentral pflegt und `kunde.suchen` anbietet. Dein Modul nutzt es nur.“
  Faustregel gegen Überbau: vorschlagen, sobald ein zweites Modul dieselben
  Dinge braucht oder es schon absehbar ist. Sonst bleiben sie im Modul, mit
  dem Hinweis, dass man sie später auslagern kann.
  Pflegt ein **vorhandenes** Modul sie schon, drei Wege nennen und einen
  empfehlen: das neue Modul nutzt das vorhandene über eine Schnittstelle
  (klein); die Daten wandern in ein neues zentrales Modul (sauber, aber mit
  Datenübernahme per Migration und Anpassung des alten Moduls, gesperrt über
  `/modul-entsperren`); oder bewusst getrennt mit Grund.
  **Mitarbeitende sind schon zentral:** das Team im Kern
  (`NutzendeService`). Nie eine eigene Tabelle dafür.
- **Zurückmelden mitdenken.** Muss das neue Modul erfahren, wenn im anderen
  etwas passiert (Aufgabe erledigt, Termin abgesagt)? Dann auf das Ereignis
  hören (`hoert: ['aufgabe.erledigt']`). Fehlt das Ereignis, vorschlagen,
  es im anderen Modul zu ergänzen.
- **Soll etwas ohne Klick passieren** (jeden Morgen Fristen prüfen,
  Erinnerungen)? Dann Zeitplan des Kerns und `aufrufenOhnePerson`; die
  Schnittstelle braucht dafür `ohnePerson: true`.
- Bietet das neue Modul selbst etwas, das andere brauchen könnten? Dann
  `bietetAn` oder `meldet` vorsehen, mit Beschreibung und Feldern. Was
  einmal angeboten ist, wird nur noch erweitert, nie inkompatibel geändert.
  Deshalb nur anbieten, was gebraucht wird, und lieber wenige Felder.
- Ist das Vorhaben eher ein Ausbau eines gesperrten Moduls, auf
  `/modul-entsperren` hinweisen.

## 4. Plan

Kurz und in Alltagssprache vorlegen:

- Name, Kennung (`id`), ein Satz Beschreibung
- Wer darf es benutzen (`standardRollen`)
- **Aufbau** nach `docs/ui-regeln.md` („Aufbau eines Moduls“), als kleine
  Skizze im Chat und im Assistenten:
  ```
  Startseite „Datenschutz“            [Neuer Dienstleister]
    Reiter: Dienstleister (12) · Verträge · Prüfungen fällig (3)
    Dienstleister klappt in der Liste auf: Angaben, Verträge, Prüfungen
  Admin → Datenschutz: Prüfintervall, Vorlage für AVV
  ```
  Je Reiter ein Satz, was man dort tut. Nie mehrere Bereiche untereinander.
- Daten: welche Tabellen mit welchen Feldern
- **Einstellungen:** alles, was festlegt, wie das Modul arbeitet, im
  Admin-Reiter (`adminReiter`, `web/Einstellungen.tsx`), nur für Admins.
  Keine Einstellungen im Modul, auch nicht für die Leitung. Gibt es keine,
  das ausdrücklich sagen.
- Was es aus den Einstellungen der Plattform liest (`liest`)
- Verbindungen: welche Schnittstellen es nutzt (`nutzt`) und anbietet
  (`bietetAn`), auf welche Ereignisse es hört (`hoert`) und welche es
  meldet (`meldet`), was ohne Klick im Zeitplan läuft, und was passiert,
  wenn das andere Modul fehlt
- Ansprache und Begriffe nach `gestaltung/unternehmen.md`; Texte nach
  außen (Dokumente, Mails an Kundschaft) getrennt festlegen
- Gestaltung nach `gestaltung/styleguide.md`
- Nachvollziehbarkeit nach `docs/plattform.md`: bei „alle Daten“ je Tabelle
  wer und wann angelegt und geändert, bei Bedarf ein Änderungsprotokoll
- Was bewusst **nicht** drin ist (für später)

Der Plan folgt den Abschnitten von `module/_vorlage/PLAN.md`, damit nichts
fehlt. Zusätzlich zu den Punkten oben gehören deshalb hinein:

- **Gelesen:** die sechs Dateien aus Abschnitt 0
- **Stufen:** Minimum, Sinnvoll, Später aus Abschnitt 2 und welche Stufe
  jetzt gebaut wird
- **Recherche:** angeboten ja oder nein, Antwort der Person. Bei nein ein
  Satz, warum sie nicht nötig war
- **Akzeptanzkriterien:** mindestens drei, in Alltagssprache, mindestens
  eines für einen Fehler- oder Grenzfall: „Angenommen es gibt noch keinen
  Dienstleister. Wenn ich die Startseite öffne. Dann sehe ich einen
  Leerzustand mit dem Knopf ‚Neuer Dienstleister‘.“ An ihnen probiert die
  Person das Modul später aus (Abschnitt 7). Schreib sie so, dass sie das
  ohne dich kann.

Erst nach Bestätigung bauen. Lieber klein anfangen und erweitern.

## 5. Gerüst

1. `npm run modul:anlegen -- <id> "<Name>"`. Das Skript kopiert
   `module/_vorlage/` und ersetzt alle Platzhalter in der richtigen
   Schreibweise (id, Klassen, Prisma-Zugriff, Tabellennamen, Datum in
   `HISTORIE.md`). Nicht von Hand kopieren.
2. **`PLAN.md` ausfüllen:** den bestätigten Plan aus Abschnitt 4 in
   `module/<id>/PLAN.md` eintragen, mit dem Tag der Bestätigung und dem
   Namen der Person unter „Freigabe“. Nichts hineinschreiben, was die
   Person nicht bestätigt hat. Die Datei bleibt im Modul und wird nie
   entfernt. `npm run pruefen` schlägt fehl, solange ein Abschnitt fehlt,
   Platzhalter stehen oder die Freigabe fehlt.
3. Manifest `modul.ts` vollständig ausfüllen (Beschreibung, Icon, Rollen,
   `liest`, `nutzt`, `bietetAn`, `hoert`, `meldet`, Nachvollziehbarkeit).
4. Nicht benötigte Teile entfernen: `api/` ganz, wenn das Modul keine
   eigenen Daten hat; `api/daten.prisma` ohne Tabellen;
   `web/Einstellungen.tsx` und `adminReiter` ohne Einstellungen.
5. Mit Tabellen: `npm run db:migration -- <id>-anlegen`.
6. `npm run pruefen`. Erst wenn das Gerüst grün ist, Inhalte bauen.

## 6. Bauen

- Datenmodell in `api/daten.prisma` nach den Regeln im Modulvertrag, dann
  `npm run db:migration -- <kurzname>`.
- Backend in `api/`: jeder Controller mit `@UseGuards(AnmeldungGuard,
  ModulGuard)` und `@Modul('<id>')`. Eingaben prüfen. Nur eigene Tabellen.
- Braucht das Modul einen Zugang (z. B. einen Schlüssel für einen
  KI-Anbieter), heißt er `MODUL_<ID>_<NAME>`. Die Person trägt ihn **im
  Assistenten** ein (`--art du --titel "<Name> eintragen" --zugang MODUL_<ID>_<NAME>`),
  kopiert ihn dort mit „in Zwischenablage kopieren“ und fügt ihn in Coolify
  bei der API unter Environment Variables ein. Nie im Chat, nie zuerst im
  Terminal.
- Frontend in `web/`: Aufbau wie im bestätigten Plan, Arbeitsbereiche als
  `Reiter` (gewählter Reiter in der Adresse, Vorbild `module/aufgaben`),
  Einträge klappen in der Liste auf (`Tabelle` mit `detail`), nie auf einer
  eigenen Seite, Eingaben immer in einem `Formular`,
  Einstellungen nur in `web/Einstellungen.tsx`. Nur Bausteine aus
  `@kern/ui`. Jede Seite mit `Seite`,
  jede Liste mit Leerzustand, Löschen mit Bestätigung, Speichern unten
  rechts. Texte in Ansprache, Ton und Begriffen aus `gestaltung/unternehmen.md`.
- `kern/` nicht ändern. Fehlt ein Baustein, anhalten und vorschlagen, ihn
  im Kern zu ergänzen. Das ist eine bewusste Kernänderung und braucht die
  Bestätigung der Person.
- Verbindungen nach „Verbindungen zwischen Modulen“ im Modulvertrag:
  anbieten mit `schnittstellen.anbieten()`, nutzen mit
  `schnittstellen.aufrufen()` (ohne Person: `aufrufenOhnePerson()` im
  Zeitplan `zeitplan.taeglich()`), Ereignisse mit `ereignisse.melden()`
  und `ereignisse.hoeren()`. Im Frontend mit `useSchnittstelle()`
  ausblenden, wenn es sie nicht gibt. `docs/schnittstellen.md` und
  `docs/schnittstellen.json` aktualisiert `npm run pruefen`, beide mit
  committen.
- In kleinen Schritten bauen und nach jedem Schritt `npm run pruefen`.
- Ändert sich beim Bauen ein Wunsch: erst `PLAN.md` anpassen (Kriterium
  ändern oder ergänzen, Eintrag unter „Änderungen am Plan“ mit Tag und
  Freigabe), dann bauen. Den Umfang nie still erweitern.

## 7. Prüfen

1. `npm run pruefen` ohne Fehler (Pflichtpunkt M1).
2. **Gegen den Plan prüfen, mit frischem Blick.** Einen Subagenten starten,
   der nur `module/<id>/PLAN.md` und den Code des Moduls bekommt, nicht den
   Verlauf dieser Sitzung. Auftrag: jedes Akzeptanzkriterium einzeln am
   Code belegen (Datei und Zeile) oder als nicht erfüllt melden, dazu
   alles, was über den Plan hinaus gebaut wurde. Geht kein Subagent, die
   Person bitten, `/modul-pruefen <id>` in einem neuen Chat zu starten.
   Befunde beheben, dann erneut `npm run pruefen`.
3. Mit der Person das Ergebnis durchgehen: was das Modul kann, wer es sieht.
4. Ausrollen: Commit, die Person bestätigt den Push, Coolify rollt aus.
   Danach Healthcheck prüfen.
5. Die Person probiert das Modul selbst aus (Pflichtpunkt M5), und zwar
   anhand der Akzeptanzkriterien aus `PLAN.md`: je Kriterium Seite,
   Schritt, erwartetes Ergebnis. Was sie ausprobiert hat, mit Tag unter
   „Ausprobiert“ in `PLAN.md` eintragen. Nichts als ausprobiert
   eintragen, was sie nicht bestätigt hat.
6. Daten im Backup? Tabellen liegen in der gemeinsamen Datenbank, Dateien
   unter `/data/dateien` (Pflichtpunkt M3).

## 8. Abschluss

- `HISTORIE.md` ergänzen, Modul in `docs/plattform.md` unter „Module“
  eintragen.
- Fragen, ob das Modul fürs Team freigegeben werden soll (Admin → Module
  → Freigaben). Dort zeigt die Übersicht auch Stand, Zugriff und
  Verbindungen aller Module.
- Ist das Modul fertig, Sperre anbieten: erst `HISTORIE.md` ergänzen
  („<Datum>: fertig, gesperrt“), dann `npm run modul:sperren -- <id>`.
  Erklären: Danach ändert Claude es nur noch nach `/modul-entsperren`.
- Commit: „Modul <Name>: <was>“.
