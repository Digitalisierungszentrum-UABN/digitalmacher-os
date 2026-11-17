---
name: profil
description: Erarbeitet Unternehmensprofil und Gestaltung der Plattform - liest die Website des Unternehmens (Impressum, Über uns, Logo, Farben, Schriften, Formen, Leistungen, Kanäle, Kernaussagen), fragt nach Styleguide oder CI-Handbuch, schreibt Startprofil, Styleguide und Thema mit Vorschau im Assistenten. Nach dem Ausrollen pflegt er das Profil über Vorschläge im Admin. Aufrufen mit /profil, auch für "Profil füllen", "Website einlesen", "Erscheinungsbild einrichten", "Design anpassen".
---

# Unternehmensprofil und Gestaltung

Das Profil ist das gemeinsame Gedächtnis der Plattform: wer wir sind, wie
wir aussehen, wie wir sprechen, was wir sagen und was nicht. Die Gestaltung
sorgt dafür, dass sich die Plattform vom ersten Start an wie ein Werkzeug
**dieses** Unternehmens anfühlt, nicht wie eine Vorlage.

## Wo was liegt

| Was | Ort | Wer ändert |
|---|---|---|
| Profil (Name der Plattform, Identität, Farben, Schrift, Ansprache, Kernaussagen, Angebot, Kanäle, Rechtliches) | vor dem Ausrollen: `docs/profil.json` (Startprofil). Danach: Datenbank der Plattform, Admin → Profil | vorher Claude nach Bestätigung im Chat, danach der Admin |
| Logos | `docs/profil-dateien/logo-hell.<svg/png>`, `logo-dunkel.<…>` | wie oben |
| Styleguide: Wirkung, Schriften, Formen, Regeln für Module | `gestaltung/styleguide.md` | Claude, mit der Person |
| Thema: konkrete Werte (Schrift, Rundungen, Knöpfe, Navigation …) | `gestaltung/thema.css`, Schriften in `gestaltung/schriften/` | Claude |
| Material der Person (Styleguide, CI-Handbuch, Briefbogen) | `material/` (nicht im Git) | die Person |

**Farben stehen nur im Profil**, nie in `thema.css` (eine Wahrheit, im
Admin änderbar). Alle Stellschrauben des Themas mit Erklärung stehen oben
in `kern/web/src/ui/stil.css`.

Beim **ersten Start** übernimmt die Plattform `docs/profil.json` und die
Logos in die Datenbank. Danach liest sie die Datei nie wieder; maßgeblich
ist der Admin. Deshalb gibt es zwei Abläufe.

## Ablauf A: Erstbefüllung vor dem Ausrollen

Teil von `/plattform-einrichten` (Abschnitt „Profil und Gestaltung“), vor
dem ersten Ausrollen. Assistent dabei:
`npm run assistent:zeige -- --art claude --etappe E --titel "Profil und Gestaltung" --vorschau` beim Arbeiten, `--art frage` mit `--vorschau` beim Abstimmen, `--art du` mit `--aufgabe`, wenn die Person Material in `material/` legen soll

### A1. Vorbereiten
1. `docs/plattform.md` lesen, besonders den Abschnitt **Vision**
   (Plattformname, Zweck, Nutzende, Ansprache). Die Werte gehen in den
   Bereich `plattform` des Profils.
2. Nach der Website fragen. Gibt es keine oder taugt sie nicht, Profil im
   Gespräch füllen (Pflichtpunkt U1 ist gelb).
3. **Nach Material fragen:** „Gibt es einen Styleguide, ein CI-Handbuch,
   einen Briefbogen oder eine Präsentation in euren Farben? Leg sie in den
   Ordner `material/` (ich lege ihn an), dann nehme ich sie mit.“ Den Ordner
   anlegen und den Pfad nennen. Er bleibt auf dem Rechner, nichts davon kommt
   ins Git.

### A2. Inhalte lesen und bestätigen
1. Website lesen: Startseite, Impressum, Über uns, Leistungen, Kontakt,
   Datenschutz. Nur Öffentliches.
2. **Vorschlagsliste** im Chat, gruppiert nach Bereichen. Je Feld: Wert,
   Quelle, Sicherheit (sicher, vermutet). Vermutungen kennzeichnen, Leeres
   offen lassen, nichts erfinden.
3. Mit der Person durchgehen: bestätigen, ändern, streichen. Bei Ansprache
   und Kernaussagen nachfragen statt ableiten. Kernaussagen nach dem Muster
   eines Messaging-Hauses: ein Satz, wofür das Unternehmen steht, drei bis
   fünf Kernaussagen mit Belegen, Begriffe, die nie verwendet werden.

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
   Klassen umbauen, keine Farben außer Flächen, die nicht im Profil stehen.
5. **`gestaltung/styleguide.md` ausfüllen:** Wirkung, Quellen, Farbrollen,
   Schriften mit Lizenz, Formen und Elemente, Texte für Oberflächen, Regeln
   für Module. Ausführlich genug, dass ein neues Modul ohne Rückfrage
   passend gebaut werden kann.
6. **Vorschau zeigen** (Assistent mit `--vorschau`, sie aktualisiert sich
   beim Speichern selbst). Mit der Person durchgehen, zwei, drei Runden
   Feinschliff sind normal. Fragen wie: „Wirkt das wie ihr? Knöpfe eher
   rund oder eckig? Navigation hell oder in eurer Farbe?“

### A4. Startprofil schreiben
1. Bestätigtes Profil als **`docs/profil.json`** schreiben, im Format des
   Typs `Profil` (`kern/vertrag/index.d.ts`), plus `"stand": "<Datum>"`.
   Pflicht: `identitaet.name`, `ansprache.form`. Mit Bereich `plattform`
   (Name und Zweck aus der Vision).
2. Logos als `docs/profil-dateien/logo-hell.<endung>` und
   `logo-dunkel.<endung>` ablegen (SVG, PNG, WebP oder JPG, höchstens 2 MB).
3. `npm run pruefen`, Pflichtpunkte U1 bis U3 in `docs/plattform.md`,
   Commit vorschlagen. Nach dem Ausrollen prüfen, ob Name, Logo und Farben
   auf der Anmeldeseite stehen.

Keine personenbezogenen Daten ins Profil außer der verantwortlichen Stelle
aus dem Impressum.

## Ablauf B: Pflege nach dem Ausrollen

Jetzt ist die Datenbank maßgeblich, und **der Admin übernimmt Änderungen**.
Claude schreibt nicht direkt in die Plattform.

1. Aktuellen Stand holen: Die Person klickt im Admin unter Profil „Für
   Claude exportieren“ und legt die Datei als `docs/profil.json` ab.
2. Website erneut lesen (auf Wunsch oder wenn `stand` älter als ein halbes
   Jahr ist), nur Abweichungen vorschlagen.
3. Bestätigte Änderungen als `docs/profil-vorschlag.json`:
   ```json
   {
     "erstelltAm": "2026-11-08",
     "felder": [
       { "feld": "identitaet.adresse", "wert": "…", "quelle": "https://muster.de/impressum", "sicherheit": "sicher" }
     ]
   }
   ```
   `feld` ist `<bereich>.<name>` wie im Typ `Profil`, Listen als Arrays.
4. Die Person übernimmt ihn im Admin: Profil → „Vorschlag einlesen“.
   Vermutete Felder sind dort nicht vorausgewählt. Logos lädt sie im selben
   Reiter hoch.
5. Danach erneut exportieren, `docs/profil-vorschlag.json` löschen.

**Gestaltung ändern** geht jederzeit über `gestaltung/thema.css` und
`gestaltung/styleguide.md` mit Vorschau im Assistenten, dann Commit, Push,
Ausrollen. Farben ändert die Person im Admin.

## Widersprüche melden

Schreibst du (Claude) Texte für ein Modul oder liest Texte, die einer
Kernaussage oder einem verbotenen Begriff widersprechen, weise darauf hin
und schlage eine Formulierung vor, die passt. Die Person entscheidet.

## Änderungen aus Modulen

Module dürfen Änderungen am Profil vorschlagen, nie selbst schreiben. Der
Vorschlag erscheint im Admin unter „Profil → Vorschläge“ und wird dort
bestätigt oder verworfen.
