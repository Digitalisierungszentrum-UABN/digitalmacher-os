---
id: 2026-11-28-ueber-digitalmacher-os
titel: Seite „Über Digitalmacher-OS“ und neues Logo
art: verbesserung
dringlichkeit: niedrig
betrifft: kern
---

## Worum es geht
Die bisherige Seite „Hinweise“ heißt jetzt „Über Digitalmacher-OS“. Sie
zeigt, wer die Vorlage herausgibt und warum, mit Links zum
Digitalisierungszentrum (Website, Veranstaltungskalender, Beratung), den
Förderern und darunter dem Haftungsausschluss. Erreichbar über den Fuß der
Plattform und der Anmeldeseite. Der Assistent hat dieselbe Seite und trägt
das neue Logo von Digitalmacher-OS und den Markenbalken des DZ.

## Warum
Wer die Plattform nutzt, soll sehen, woher sie kommt und wo es Beratung und
Veranstaltungen gibt.

## Für wen sinnvoll
Für alle Installationen. Die Seite lädt nichts von fremden Servern; die
Links öffnen die Website des DZ erst beim Klick.

## Umsetzung
Aus der Vorlage übernehmen: `kern/web/src/hinweise.tsx`, den Ordner
`kern/web/src/ueber/` (Logos), den Abschnitt „Über Digitalmacher-OS“ in
`kern/web/src/ui/stil.css`, die Links in `kern/web/src/shell.tsx` und
`kern/web/src/anmelden.tsx`. Für den Assistenten `scripts/assistent/ueber.html`,
`seite.html`, `assistent.mjs` und die neuen Dateien in
`scripts/assistent/medien/`.

## Prüfung
- `npm run pruefen` bestanden.
- Im Fuß der Plattform „Über Digitalmacher-OS“ anklicken: Logo, DZ-Block mit
  drei Knöpfen und die Förderleiste erscheinen.
