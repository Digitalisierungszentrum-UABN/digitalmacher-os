# Neuerungen

Es gibt keine Updates, die in deine Plattform eingespielt werden. Nach „Use
this template“ gehört dein Repo dir, und jede Plattform entwickelt sich
anders. Verbesserungen und Sicherheitshinweise kommen deshalb als
**Beschreibungen**: was, warum, für wen sinnvoll, wie prüfen.

`/neuerungen` liest die Beschreibungen aus der Vorlage (die Adresse steht in
`docs/plattform.md` unter „Herkunft“), gleicht sie mit deinem Stand ab,
empfiehlt, setzt nach deiner Bestätigung um und prüft das Ergebnis. Was
umgesetzt, abgelehnt oder offen ist, steht in `docs/plattform.md`.

## Aufbau einer Beschreibung

Eine Datei je Neuerung: `neuerungen/JJJJ-MM-TT-<kurzname>.md`.

```markdown
---
id: 2026-11-08-beispiel
titel: Kurzer Titel
art: verbesserung        # verbesserung oder sicherheit
dringlichkeit: normal    # niedrig, normal, hoch (bei sicherheit: hoch = sofort)
betrifft: kern           # kern, module, betrieb, server, haftungsausschluss
---

## Worum es geht
Was sich ändert, in zwei, drei Sätzen.

## Warum
Welches Problem es löst oder welches Risiko es verringert.

## Für wen sinnvoll
Wann es sich lohnt und wann nicht.

## Umsetzung
Was zu tun ist, beschrieben am Ergebnis, nicht als feste Schritte. Jede
Plattform hat sich anders entwickelt; Claude passt die Umsetzung an.

## Prüfung
Wie festgestellt wird, dass das Ergebnis erreicht ist, z. B. ein Aufruf mit
erwarteter Antwort oder ein Eintrag, der vorhanden sein muss.
```

## Beschreibungen

| Datum | Neuerung | Art |
|---|---|---|
| 31.12.2026 | [Volle Breite, aufklappende Listen, Speichern immer in Sicht](2026-12-31-listen-und-speichern.md) | Verbesserung |
| 16.12.2026 | [Bestätigter Plan mit Akzeptanzkriterien je Modul](2026-12-16-plan-je-modul.md) | Verbesserung |
| 08.12.2026 | [Aufbau der Module mit Reitern, Einstellungen nur im Admin](2026-12-08-aufbau-der-module.md) | Verbesserung |
| 08.12.2026 | [Kurzname der Plattform für Server, Backup und Coolify](2026-12-08-kurzname.md) | Verbesserung |
| 28.11.2026 | [Seite „Über Digitalmacher-OS“ und neues Logo](2026-11-28-ueber-digitalmacher-os.md) | Verbesserung |
| 28.11.2026 | [Zugänge immer im Assistenten eintragen](2026-11-28-zugaenge-im-assistenten.md) | Verbesserung |
| 18.11.2026 | [Assistent wird nach der Einrichtung zur Werkstatt](2026-11-18-assistent-als-werkstatt.md) | Verbesserung |
| 18.11.2026 | [Rahmen im Repo, schlanke Einstellungen im Admin](2026-11-18-rahmen-statt-profil.md) | Verbesserung |
| 18.11.2026 | [Modulübersicht im Admin](2026-11-18-moduluebersicht-im-admin.md) | Verbesserung |
| 17.11.2026 | [Verbindungen zwischen Modulen ausgebaut](2026-11-17-verbindungen-ausgebaut.md) | Verbesserung |
| 17.11.2026 | [Login gehärtet: Fehlversuche, Abmelden, Bremse je Adresse](2026-11-17-login-haertung.md) | Sicherheit, hoch |
| 17.11.2026 | [Firewall für Docker, root nur von innen, Coolify im Backup](2026-11-17-server-nach-coolify.md) | Sicherheit, hoch |
| 17.11.2026 | [Rollen × Module im Admin](2026-11-17-rollen-mal-module.md) | Verbesserung |
| 17.11.2026 | [Schnittstellen zwischen Modulen](2026-11-17-schnittstellen-zwischen-modulen.md) | Verbesserung |
| 17.11.2026 | [Eigener Plattformname und Gestaltung nach Styleguide](2026-11-17-plattformname-und-gestaltung.md) | Verbesserung |
