---
id: 2026-11-17-plattformname-und-gestaltung
titel: Eigener Plattformname und Gestaltung nach Styleguide
art: verbesserung
dringlichkeit: normal
betrifft: kern
---

## Worum es geht
- Das Profil kennt einen eigenen **Namen der Plattform** und ihren **Zweck**
  (Bereich `plattform`). Kopfzeile, Browser-Titel, Anmeldung und Mails
  nutzen ihn; die Einladung sagt nicht mehr „unsere Plattform“.
- Neben der Markenfarbe gibt es eine **Farbe für Knöpfe und Links**, für
  Marken, deren Farbe auf Weiß zu hell ist.
- Das Grunddesign ist lebendiger und hat viele Stellschrauben. Das Thema des
  Unternehmens liegt in `gestaltung/thema.css`, beschrieben in
  `gestaltung/styleguide.md`, Schriften selbst gehostet in
  `gestaltung/schriften/`.
- Neue Installationen übernehmen beim ersten Start `docs/profil.json` als
  Startprofil.

## Warum
Im ersten Testlauf wirkte die Plattform nüchtern, und Standardtexte blieben
stehen, weil das Profil erst nach dem Ausrollen kam.

## Für wen sinnvoll
Für alle, die ihre Plattform näher an das eigene Erscheinungsbild bringen
wollen. Das Startprofil betrifft nur neue Installationen.

## Umsetzung
Aus der Vorlage übernehmen: `kern/web/src/ui/stil.css`, die Felder in
`kern/vertrag/index.d.ts`, `profil.schema.ts`, Admin-Formular, Mails,
`plattformName()`, Import von `gestaltung/thema.css` in `kern/web/src/main.tsx`
und den Ordner `gestaltung/`. Eigene Anpassungen an `stil.css` vorher sichern
und als Werte in `gestaltung/thema.css` überführen. Danach mit `/profil` den
Styleguide erarbeiten.

## Prüfung
- `npm run pruefen` bestanden.
- Nach dem Ausrollen: Im Admin unter Profil gibt es „Name der Plattform“;
  ein gesetzter Name erscheint in Kopfzeile und Einladungsmail.
- Die Plattform zeigt Schrift und Formen aus `gestaltung/thema.css`.
