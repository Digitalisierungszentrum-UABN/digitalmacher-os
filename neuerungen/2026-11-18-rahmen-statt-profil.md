---
id: 2026-11-18-rahmen-statt-profil
titel: Rahmen im Repo, schlanke Einstellungen im Admin
art: verbesserung
dringlichkeit: normal
betrifft: kern
---

## Worum es geht
Das Unternehmensprofil war zweierlei: Einstellungen, die die Plattform beim
Laufen braucht, und Wissen, nach dem Claude Module baut. Das ist jetzt
getrennt:

- **Admin → Plattform** (früher „Profil“): nur noch Name und Zweck der
  Plattform, Name des Unternehmens, du oder Sie, Farben, Logo, Links zu
  Impressum und Datenschutz.
- **Rahmen im Repo, `gestaltung/`:** `unternehmen.md` (Ton, Kernaussagen,
  Begriffe, Angebot, Kanäle) neben `styleguide.md` und `thema.css`. Claude
  liest ihn vor jedem Modul und pflegt ihn im Chat.
- **Startwerte** für die erste Inbetriebnahme: `gestaltung/plattform.json`
  und `gestaltung/logo-hell.<endung>`, `logo-dunkel.<endung>` (bisher
  `docs/profil.json` und `docs/profil-dateien/`).
- **Entfallen:** „Für Claude exportieren“, „Vorschlag einlesen“, der Reiter
  „Vorschläge“ und die Möglichkeit für Module, Profiländerungen
  vorzuschlagen (Tabelle `profil_vorschlag`).

## Warum
Niemand denkt daran, nach jeder Änderung im Admin das Profil wieder an
Claude zu geben. Was Claude zum Bauen braucht, gehört deshalb dorthin, wo
Claude arbeitet: ins Repo. Die Plattform behält nur, was sie wirklich nutzt.

## Für wen sinnvoll
Für alle Plattformen.

## Umsetzung
1. **Vorher sichern:** Im Admin unter Profil alle Angaben ansehen, die es
   künftig nicht mehr gibt (Ton, Beispieltexte, verbotene Begriffe,
   Kernaussagen, Angebot, Kanäle, Adresse, Rechtsform, Schrift). Claude
   überträgt sie nach `gestaltung/unternehmen.md` (Vorlage aus der Vorlage
   übernehmen). Gibt es `docs/profil.json`, daraus übernehmen und die Werte
   für Name, Farben, Ansprache und Links als `gestaltung/plattform.json`
   ablegen, Logos aus `docs/profil-dateien/` nach `gestaltung/`.
2. Aus der Vorlage übernehmen: `kern/vertrag/index.d.ts` (Typ `Profil`),
   `kern/api/src/profil/`, die Migration `profil_vorschlaege_entfernen`,
   `kern/web/src/admin/` (profil.tsx, admin.tsx; vorschlaege.tsx und
   profil-vorschlag.tsx löschen), `kern/web/src/ui/kontext.tsx`,
   `deploy/api.Dockerfile` (kopiert `gestaltung/` statt `docs/`), Vorschau
   im Assistenten, Hinweise in CLAUDE.md, Modulvertrag, UI-Regeln,
   Pflichtpunkten, `gestaltung/`.
3. Ruft ein eigenes Modul `ProfilService.vorschlagen()` auf, diese Stelle
   entfernen. Liest ein Modul eines der entfallenen Felder, Texte stattdessen
   nach `gestaltung/unternehmen.md` fest einbauen.
4. Die Migration löscht die Tabelle `profil_vorschlag`. Vorher Backup.
   Web und API gemeinsam ausrollen.

Die Werte der entfallenen Felder bleiben in der Datenbank liegen, bis im
Admin das nächste Mal gespeichert wird. Danach sind sie weg.

## Prüfung
- `npm run pruefen` bestanden.
- Admin → Allgemein → Plattform zeigt nur noch Plattform, Farben,
  Rechtliches und Logo, keine Knöpfe zum Exportieren oder Einlesen.
- `gestaltung/unternehmen.md` ist ausgefüllt.
