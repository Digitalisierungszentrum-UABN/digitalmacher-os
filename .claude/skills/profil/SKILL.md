---
name: profil
description: Befüllt und pflegt das Unternehmensprofil - liest die Website des Unternehmens (Impressum, Über uns, Logo, Farben, Leistungen, Kanäle, Kernaussagen), erstellt eine Vorschlagsliste mit Quelle je Feld zum Bestätigen und bereitet den Import in der Plattform vor. Auch für den Abgleich mit der Website und für Kernaussagen nach dem Muster eines Messaging-Hauses. Aufrufen mit /profil, auch für "Profil füllen", "Website einlesen", "Erscheinungsbild einrichten".
---

# Unternehmensprofil

Das Profil ist das gemeinsame Gedächtnis der Plattform: wer wir sind, wie
wir aussehen, wie wir sprechen, was wir sagen und was nicht. Einmal gepflegt,
von allen Modulen gelesen, nie kopiert.

**Wo das Profil liegt:** in der Datenbank der Plattform, gepflegt im Admin
unter „Allgemein → Profil“. Dieser Skill schreibt nie direkt in die
Plattform. Er erstellt einen Vorschlag, den die Person im Admin prüft und
übernimmt. Nichts wird ungeprüft übernommen.

**Was Claude kennt:** `docs/profil.json` ist der Stand des Profils, den
Claude beim Bauen kennt (Ansprache, Kernaussagen, Farben), ohne
personenbezogene Daten. Die Plattform ist maßgeblich. Weichen beide ab, gilt
der Export aus dem Admin.

## Felder

| Bereich | Felder |
|---|---|
| Identität | Name, Rechtsform, Adresse, Standorte, Region, Gründungsjahr |
| Erscheinungsbild | Logo hell, Logo dunkel, Primärfarbe, Akzentfarbe, Schrift (nur frei nutzbare Schriften) |
| Ansprache | du oder Sie, Tonalität in drei Worten, Beispieltexte, verbotene Begriffe |
| Kernaussagen | Was uns ausmacht, wofür wir stehen, was wir nie sagen |
| Angebot | Leistungen oder Produkte, Branche, Zielgruppen, was uns unterscheidet |
| Kanäle | Website, Social-Media-Profile, Newsletter |
| Rechtliches | Link zum Impressum, Link zur Datenschutzerklärung, Verantwortliche |

Team und Ansprechpartner kommen aus der Nutzerverwaltung, die Übersicht der
Module aus den Manifesten. Beides gehört nicht in den Vorschlag.

## Ablauf: Erstbefüllung

1. `docs/plattform.md` und, falls vorhanden, `docs/profil.json` lesen.
2. Nach der Website fragen. Hat das Unternehmen keine oder taugt sie nicht,
   Profil im Gespräch füllen (Pflichtpunkt U1 ist gelb).
3. Website lesen: Startseite, Impressum, Über uns, Leistungen,
   Kontakt, Datenschutz. Logo-Datei und Farben aus der Seite ermitteln
   (Logo-URL, häufigste Markenfarben im Stylesheet). Nur lesen, was
   öffentlich ist.
4. **Vorschlagsliste** zeigen, gruppiert nach Bereichen. Je Feld: Wert,
   Quelle (Seite), Sicherheit (sicher, vermutet). Vermutungen klar als
   solche kennzeichnen. Leere Felder offen lassen, nicht erfinden.
5. Mit der Person durchgehen: bestätigen, ändern oder streichen. Bei
   Ansprache und Kernaussagen nachfragen statt ableiten. Kernaussagen nach
   dem Muster eines Messaging-Hauses: ein Satz, wofür das Unternehmen steht,
   drei bis fünf Kernaussagen mit Belegen, Begriffe, die nie verwendet
   werden.
6. Farben auf Lesbarkeit prüfen (Kontrast zu Weiß und zu dunklem Hintergrund
   mindestens 4,5 : 1 für Text). Reicht es nicht, eine angepasste Variante
   vorschlagen und erklären.
7. Bestätigten Vorschlag als `docs/profil-vorschlag.json` schreiben. Ein
   Eintrag je Feld; `feld` ist `<bereich>.<name>` wie in der Tabelle oben
   (Namen wie im Typ `Profil` in `kern/vertrag/index.d.ts`), Listen als
   Arrays:

   ```json
   {
     "erstelltAm": "2026-11-08",
     "felder": [
       { "feld": "identitaet.name", "wert": "Muster GmbH", "quelle": "https://muster.de/impressum", "sicherheit": "sicher" },
       { "feld": "erscheinungsbild.primaerfarbe", "wert": "#1d4e89", "quelle": "https://muster.de (Stylesheet)", "sicherheit": "vermutet" },
       { "feld": "angebot.leistungen", "wert": ["Beratung", "Montage"], "quelle": "https://muster.de/leistungen", "sicherheit": "sicher" }
     ]
   }
   ```

   Logo-Dateien unter `docs/profil-dateien/` ablegen.
8. Die Person übernimmt ihn im Admin: „Allgemein → Profil → Vorschlag
   einlesen“, Datei auswählen, Felder einzeln bestätigen. Vermutete Felder
   sind dort nicht vorausgewählt. Logos lädt sie im selben Reiter hoch.
9. Danach im Admin „Für Claude exportieren“ klicken und die Datei als
   `docs/profil.json` ablegen lassen. `docs/profil-vorschlag.json` löschen,
   Pflichtpunkte U1 bis U3 in `docs/plattform.md` eintragen, Commit
   vorschlagen.

## Ablauf: Abgleich mit der Website

Auf Wunsch oder wenn das letzte Datum in `docs/profil.json` älter als ein
halbes Jahr ist: Website erneut lesen, mit `docs/profil.json` vergleichen und
nur Abweichungen vorschlagen („Auf eurer Website steht inzwischen eine neue
Adresse. Übernehmen?“). Weiter wie ab Schritt 5.

## Widersprüche melden

Schreibst du (Claude) Texte für ein Modul oder liest Texte, die einer
Kernaussage oder einem verbotenen Begriff widersprechen, weise darauf hin
und schlage eine Formulierung vor, die passt. Die Person entscheidet.

## Änderungen aus Modulen

Module dürfen Änderungen am Profil vorschlagen, nie selbst schreiben. Der
Vorschlag erscheint im Admin unter „Profil → Vorschläge“ und wird dort
bestätigt oder verworfen.
