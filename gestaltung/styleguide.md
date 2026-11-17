# Styleguide

Beschreibt, wie die Plattform aussieht und sich anfühlt. Entsteht im Schritt
„Rahmen und Gestaltung“ (`/profil`) aus Website, vorhandenem Styleguide oder
CI-Handbuch des Unternehmens. Claude liest ihn vor jedem neuen Modul,
zusammen mit `gestaltung/unternehmen.md`.

Solange hier nichts eingetragen ist, gilt das Grunddesign des Kerns.

## Wirkung

<!-- Zwei, drei Sätze: Wie soll die Plattform wirken? Z. B. „ruhig, handwerklich,
klar; viel Weißraum, kräftige Überschriften“. -->

## Quellen

<!-- Woher die Gestaltung stammt: Website (Adresse), Styleguide oder CI-Handbuch
(Datei in material/, nicht im Git), Datum. -->

## Farben

Werte stehen in den Einstellungen der Plattform (Admin → Plattform, Startwerte in `gestaltung/plattform.json`), hier nur die Rollen:

| Rolle | Wert | Wofür |
|---|---|---|
| Primärfarbe (Marke) | | Flächen, Band oben, Markierungen |
| Farbe für Knöpfe und Links | | lesbar auf Weiß (Kontrast mindestens 4,5 : 1) |
| Akzentfarbe | | sparsam, z. B. Verlauf im Band |

## Schrift

| Wofür | Schrift | Datei | Lizenz |
|---|---|---|---|
| Text | | | |
| Überschriften | | | |

Ist die Hausschrift lizenzpflichtig, steht hier die freie Ersatzschrift und
warum sie gewählt wurde. Schriftdateien mit Weblizenz können später in
`gestaltung/schriften/` nachgereicht werden.

## Formen und Elemente

- Ecken: <!-- z. B. leicht gerundet (8 px), Knöpfe als Pille -->
- Knöpfe: <!-- z. B. kräftig, Großbuchstaben, ohne Schatten -->
- Navigation: <!-- z. B. Fläche in Markenfarbe, weiße Schrift -->
- Karten und Tabellen: <!-- z. B. flach mit Linie statt Schatten -->

## Texte

Ansprache, Ton und Begriffe stehen in `gestaltung/unternehmen.md`. Hier nur, was für Oberflächen gilt,
z. B. „Knöpfe als Verb: Speichern, Anlegen, Senden“.

## Für neue Module

- Nur Bausteine aus `@kern/ui`, keine eigenen Farben, Schriften oder Abstände.
- Was hier unter Wirkung steht, gilt auch für Texte und Leerzustände im Modul.
