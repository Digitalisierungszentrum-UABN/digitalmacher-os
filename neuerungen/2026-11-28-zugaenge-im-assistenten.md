---
id: 2026-11-28-zugaenge-im-assistenten
titel: Zugänge immer im Assistenten eintragen
art: verbesserung
dringlichkeit: normal
betrifft: kern
---

## Worum es geht
Schlüssel, Tokens und Passwörter trägt die Person immer im Assistenten ein,
in einem verdeckten Feld. Erzeugte Werte kopiert sie dort in den
Passwort-Manager. Das Terminal ist nur noch die Rückfallebene, wenn der
Assistent nicht startet.

## Warum
Im zweiten Testlauf bat Claude darum, ein Passwort im Terminal einzugeben,
obwohl der Assistent lief. CLAUDE.md, die Fehlermeldung der Skripte und der
Schutz-Hook nannten noch das Terminal als Weg.

## Für wen sinnvoll
Für alle Installationen.

## Umsetzung
Aus der Vorlage übernehmen: Abschnitt „Geheimnisse“ und Befehlstabelle in
CLAUDE.md, `scripts/lib/zugaenge.mjs` (Meldung bei fehlendem Zugang),
`.claude/hooks/zugaenge-schuetzen.mjs` (Meldung), Skills
`/plattform-einrichten` und `/neues-modul`, Anleitungen
`zugaenge-eingeben.md`, `hetzner-token.md`, `README.md` in
`docs/anleitungen/` und `docs/coolify.md`.

## Prüfung
- Fehlt ein Zugang, nennt die Meldung zuerst den Assistenten.
- Beim nächsten Zugang blendet Claude ein Feld im Assistenten ein, statt das
  Terminal vorzuschlagen.
