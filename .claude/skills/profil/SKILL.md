---
name: profil
description: Erarbeitet den Rahmen, nach dem Claude Module baut, und die Gestaltung der Plattform - liest die Website des Unternehmens (Impressum, Über uns, Logo, Farben, Schriften, Formen, Leistungen, Kanäle, Kernaussagen), fragt nach Styleguide oder CI-Handbuch, schreibt gestaltung/unternehmen.md, styleguide.md, thema.css und die Startwerte gestaltung/plattform.json mit Vorschau im Assistenten. Pflegt den Rahmen später im Chat weiter. Aufrufen mit /profil, auch für "Profil füllen", "Website einlesen", "Erscheinungsbild einrichten", "Design anpassen", "Ton ändern".
---

# Rahmen und Gestaltung

Der Rahmen sagt Claude, **wonach** Module gebaut werden: wer das Unternehmen
ist, wie es spricht, welche Begriffe gelten, wie die Plattform aussieht. Er
liegt im Repo, dort, wo Claude arbeitet. Die Plattform selbst kennt davon nur
das, was sie beim Laufen braucht.

## Wo was liegt

| Was | Ort | Wer ändert |
|---|---|---|
| Unternehmen: wer, Ansprache und Ton, Kernaussagen, Begriffe, Angebot, Kanäle | `gestaltung/unternehmen.md` | Claude, im Chat mit der Person |
| Styleguide: Wirkung, Farbrollen, Schriften, Formen, Regeln für Module | `gestaltung/styleguide.md` | Claude, mit der Person |
| Thema: konkrete Werte (Schrift, Rundungen, Knöpfe, Navigation …) | `gestaltung/thema.css`, Schriften in `gestaltung/schriften/` | Claude |
| Einstellungen der Plattform: Name, Zweck, Unternehmen, du/Sie, Farben, Logo, Impressum, Datenschutz | vor dem ersten Ausrollen: `gestaltung/plattform.json` und `gestaltung/logo-hell.<endung>`, `logo-dunkel.<endung>`. Danach: Admin → Plattform | vorher Claude, danach der Admin |
| Material der Person (Styleguide, CI-Handbuch, Briefbogen) | `material/` (nicht im Git) | die Person |

**Farben stehen nur in den Einstellungen der Plattform**, nie in
`thema.css`. Alle Stellschrauben des Themas mit Erklärung stehen oben in
`kern/web/src/ui/stil.css`.

Beim **ersten Start** übernimmt die Plattform `gestaltung/plattform.json` und
die Logos in die Datenbank. Danach liest sie die Datei nie wieder; Name,
Farben, Logo und Links ändert der Admin. Claude braucht diese Werte zum
Bauen nicht, Module nutzen nur Platzhalter wie „Markenfarbe“.

## Ablauf A: Erstbefüllung vor dem Ausrollen

Teil von `/plattform-einrichten` (Abschnitt „Rahmen und Gestaltung“), vor
dem ersten Ausrollen. Assistent dabei:
`npm run assistent:zeige -- --art claude --etappe F --titel "Rahmen und Gestaltung" --vorschau` beim Arbeiten, `--art frage` mit `--vorschau` beim Abstimmen, `--art du` mit `--aufgabe`, wenn die Person Material in `material/` legen soll

**Die Vorschau zeigt nur, was in den Dateien steht.** Solange
`gestaltung/thema.css`, `gestaltung/plattform.json` und die Logos nicht
geschrieben sind, zeigt sie das Grunddesign des Kerns. Deshalb: Den
Vorschlag zur Gestaltung **nie nur im Chat** machen und dann mit
`--vorschau` fragen „Passt das?“. Erst den Entwurf schreiben (A3, Schritte
3 bis 6), dann die Vorschau zeigen und darüber abstimmen. Änderungen der
Person sofort in die Dateien übernehmen, nicht sammeln.

### A1. Vorbereiten
1. `docs/plattform.md` lesen, besonders den Abschnitt **Vision**
   (Plattformname, Zweck, Nutzende, Ansprache).
2. Nach der Website fragen. Gibt es keine oder taugt sie nicht, den Rahmen
   im Gespräch füllen (Pflichtpunkt U1 ist gelb).
3. **Nach Material fragen:** „Gibt es einen Styleguide, ein CI-Handbuch,
   einen Briefbogen oder eine Präsentation in euren Farben? Leg sie in den
   Ordner `material/` (ich lege ihn an), dann nehme ich sie mit.“ Den Ordner
   anlegen und den Pfad nennen. Er bleibt auf dem Rechner, nichts davon kommt
   ins Git.

### A2. Unternehmen erfassen
1. Website lesen: Startseite, Impressum, Über uns, Leistungen, Kontakt,
   Datenschutz. Nur Öffentliches.
2. **Vorschlagsliste** im Chat, gruppiert wie `gestaltung/unternehmen.md`.
   Nur Unternehmen, Ton und Begriffe; die Gestaltung kommt als Entwurf in
   die Vorschau (A3), nicht als Tabelle in den Chat. Assistent dabei ohne
   `--vorschau` (`--art frage --titel "Passt das zu euch?"`).
   Je Angabe: Wert, Quelle, sicher oder vermutet. Leeres offen lassen,
   nichts erfinden.
3. Mit der Person durchgehen: bestätigen, ändern, streichen. Bei Ansprache,
   Ton und Kernaussagen nachfragen statt ableiten. Kernaussagen nach dem
   Muster eines Messaging-Hauses: ein Satz, wofür das Unternehmen steht, drei
   bis fünf Kernaussagen mit Belegen, Begriffe, die nie verwendet werden.
   Ansprache nach außen (Mails an Kundschaft, Dokumente) getrennt klären.
4. **`gestaltung/unternehmen.md` schreiben**, mit Stand und Quellen.

### A3. Gestaltung erarbeiten (nicht abkürzen)
Hier entsteht, wie sich die Plattform anfühlt. Nimm dir Zeit dafür.

1. **Erscheinungsbild der Website und des Materials untersuchen:**
   - Logo-Dateien (SVG bevorzugt), helle und dunkle Variante.
   - Farben aus den Stylesheets: Markenfarbe, zweite Farbe, Hintergründe,
     Farbe der Navigation, Farbe von Knöpfen und Links.
   - Schriften (`font-family`, `@font-face`), Gewichte von Überschriften,
     Großbuchstaben bei Knöpfen oder Überschriften.
   - Formen: Rundungen von Knöpfen, Karten und Bildern, Schatten oder Linien,
     Dichte (viel oder wenig Weißraum).
   - Wirkung in drei Worten (z. B. „ruhig, handwerklich, klar“).
2. **Farben prüfen:** Kontrast von Text- und Knopffarbe zu Weiß mindestens
   4,5 : 1. Ist die Markenfarbe zu hell (typisch bei Türkis, Gelb, Hellgrün),
   bleibt sie `primaerfarbe` (Flächen, Band, Markierungen), und eine
   dunklere, lesbare Variante wird `aktionsfarbe`. Erklären, warum.
3. **Schrift:** nur selbst gehostet. Freie Schrift (z. B. aus dem
   Google-Fonts-Katalog oder Fontsource, Lizenz OFL) als `woff2` nach
   `gestaltung/schriften/` laden und die Lizenzdatei dazulegen. Ist die
   Hausschrift lizenzpflichtig: eine ähnliche freie Schrift wählen,
   begründen, und sagen, dass Dateien mit Weblizenz nachgereicht werden
   können. Nie von fremden Servern einbinden (Datenschutz).
4. **`gestaltung/thema.css` schreiben:** `@font-face` und Werte der
   Stellschrauben aus `stil.css` (Schriften, Titelgewicht, Rundungen,
   Knopfform, Navigation, Band, Schatten, Dichte). Nur Variablen, keine
   Klassen umbauen, keine Farben außer Flächen, die nicht in den
   Einstellungen stehen.
5. **`gestaltung/styleguide.md` ausfüllen:** Wirkung, Quellen, Farbrollen,
   Schriften mit Lizenz, Formen und Elemente, Texte für Oberflächen, Regeln
   für Module. Ausführlich genug, dass ein neues Modul ohne Rückfrage
   passend gebaut werden kann.
6. **Startwerte schreiben** (für Vorschau und ersten Start), siehe A4.
7. **Vorschau zeigen** (Assistent mit `--vorschau`, sie aktualisiert sich
   beim Speichern selbst), erst wenn Schritte 3 bis 6 geschrieben sind.
   Selbst einen Blick darauf werfen, bevor du fragst (stimmt Logo, Schrift,
   Farbe?). Mit der Person durchgehen, zwei, drei Runden
   Feinschliff sind normal. Fragen wie: „Wirkt das wie ihr? Knöpfe eher
   rund oder eckig? Navigation hell oder in eurer Farbe?“

### A4. Startwerte
1. **`gestaltung/plattform.json`**, im Format des Typs `Profil`
   (`kern/vertrag/index.d.ts`):
   ```json
   {
     "plattform": { "name": "Werkbank", "zweck": "Werkzeuge für Büro und Kolonnen" },
     "identitaet": { "name": "Gärtnerei Muster GmbH" },
     "erscheinungsbild": { "primaerfarbe": "#2f6f4e", "aktionsfarbe": "#2f6f4e", "akzentfarbe": "#c47f2a" },
     "ansprache": { "form": "du" },
     "rechtliches": { "impressum": "https://…/impressum", "datenschutz": "https://…/datenschutz" }
   }
   ```
   Pflicht: `identitaet.name`, `ansprache.form`. Die Ansprache muss zu
   `unternehmen.md` passen.
2. Logos als `gestaltung/logo-hell.<endung>` und `logo-dunkel.<endung>`
   (SVG, PNG, WebP oder JPG, höchstens 2 MB).
3. `npm run pruefen`, Pflichtpunkte U1 bis U3 in `docs/plattform.md`,
   Commit vorschlagen. Nach dem Ausrollen prüfen, ob Name, Logo und Farben
   auf der Anmeldeseite stehen.

Keine personenbezogenen Daten in den Rahmen außer der verantwortlichen
Stelle aus dem Impressum.

## Ablauf B: Pflege später

Der Rahmen liegt im Repo, also gibt es nichts abzugleichen.

- **Unternehmen, Ton, Begriffe ändern** („wir sagen jetzt Sie“, „neue
  Leistung“): `gestaltung/unternehmen.md` im Chat anpassen, Commit. Gilt für
  alle Module, die danach gebaut oder geändert werden. Bei du/Sie zusätzlich
  sagen: „Stell die Ansprache auch im Admin unter Plattform um, dann passen
  Anmeldung und Mails. Vorhandene Module haben ihre Texte fest eingebaut;
  soll ich sie umstellen?“ Gesperrte Module nur über `/modul-entsperren`.
- **Website erneut lesen** (auf Wunsch oder wenn der Stand in
  `unternehmen.md` älter als ein halbes Jahr ist): nur Abweichungen
  vorschlagen, nach Bestätigung eintragen.
- **Gestaltung ändern:** `gestaltung/thema.css` und `styleguide.md` mit
  Vorschau im Assistenten, dann Commit, Push, Ausrollen.
- **Name, Farben, Logo, Links** ändert die Person selbst im Admin unter
  Plattform. Claude muss dafür nichts tun. Für die Vorschau im Assistenten
  bei Bedarf `gestaltung/plattform.json` nachziehen.

## Widersprüche melden

Schreibst du (Claude) Texte für ein Modul oder liest Texte, die einer
Kernaussage oder einem Begriff aus `unternehmen.md` widersprechen, weise
darauf hin und schlage eine Formulierung vor, die passt. Die Person
entscheidet.
