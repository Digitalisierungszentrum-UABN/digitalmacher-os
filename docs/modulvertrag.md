# Modulvertrag

Jedes eigene Werkzeug ist ein Modul. Ein Modul liegt vollständig in einem
Ordner `module/<id>/` und beschreibt sich in **genau einer Datei**, dem
Manifest `modul.ts`. Daraus leitet der Kern Navigation, Startseite, Rechte,
Admin-Reiter und Modulübersicht ab. Ein Modul wird nirgends sonst
eingetragen.

Neue Module entstehen mit `/neues-modul` aus `module/_vorlage/`.
`npm run pruefen` stellt sicher, dass jedes Modul den Vertrag einhält.

## Aufbau eines Moduls

```
module/<id>/
  modul.ts               Manifest (Pflicht)
  HISTORIE.md            Änderungshistorie in Alltagssprache (Pflicht)
  web/
    index.tsx            Seiten des Moduls (Pflicht)
    Einstellungen.tsx    Inhalt des Admin-Reiters (nur mit adminReiter)
  api/
    <id>.module.ts       Backend des Moduls als NestJS-Modul (optional)
    daten.prisma         Tabellen des Moduls (optional)
  sperre.json            nur, wenn das Modul gesperrt ist
```

Die `<id>` ist klein geschrieben, ohne Umlaute, Wörter mit Bindestrich
(`fahrzeug-vermietung`), und gleich dem Ordnernamen. Sie ändert sich nie,
weil Freigaben und Daten an ihr hängen.

## Manifest

```ts
import { defineModul } from '@kern/vertrag';

export default defineModul({
  id: 'aufgaben',
  name: 'Aufgaben',
  beschreibung: 'Aufgaben im Team verteilen und nachhalten',
  icon: 'liste',
  standardRollen: ['team', 'leitung', 'admin'],
  adminReiter: 'Aufgaben',
  liest: ['profil.ansprache', 'team'],
  stelltBereit: ['aufgabe'],
  nachvollziehbarkeit: 'keine',
});
```

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `id` | ja | eindeutige Kennung, gleich dem Ordnernamen |
| `name` | ja | Name in Navigation und Startseite, kurz |
| `beschreibung` | ja | ein Satz: wofür das Modul da ist. Steht auf der Startseite und in der Modulübersicht |
| `icon` | ja | Name aus der Icon-Liste des Kerns (`kern/web/src/ui/icons.tsx`) |
| `standardRollen` | ja | Rollen, die das Modul ohne Einzelfreigabe benutzen dürfen: `team`, `leitung`, `admin` |
| `adminReiter` | nein | Titel des eigenen Reiters im Admin. Dann ist `web/Einstellungen.tsx` Pflicht |
| `liest` | ja | was das Modul aus dem Profil liest, z. B. `profil.name`, `profil.ansprache`, `profil.farben`, `team`. Leere Liste, wenn nichts |
| `stelltBereit` | ja | Objekte, die das Modul für andere führt, z. B. `fahrzeug`. Leere Liste, wenn keine |
| `nachvollziehbarkeit` | ja | `alle`, `einstellungen` oder `keine`, nach der Entscheidung in `docs/plattform.md` |

Das Manifest enthält nur Daten, keinen Code und keine Komponenten. Es wird
von Frontend und Backend gleichermaßen gelesen.

## Rollen und Freigaben

- Rollen beschreiben Rechte, keine Hierarchie:
  - `team`: Mitarbeitende, die Module benutzen
  - `leitung`: wie `team`, dazu Auswertungen und Einstellungen, die das Modul ausdrücklich für die Leitung vorsieht
  - `admin`: verwaltet Plattform, Profil, Nutzende und Freigaben
- **Rolle = Voreinstellung, Person = Ausnahme.** `standardRollen` legt fest,
  wer ein Modul benutzen darf. Im Admin kann eine einzelne Person zusätzlich
  freigeschaltet oder ausgeschlossen werden.
- **Geschützt wird im Backend.** Jeder Endpunkt eines Moduls trägt die
  Modul-Prüfung (`@Modul('<id>')`). Die Navigation blendet nur aus, sie
  schützt nichts.
- Freigaben regeln, wer ein Modul **benutzen** darf. Die Sperre regelt, ob es
  **weiterentwickelt** werden darf.

## Frontend: `web/`

- `web/index.tsx` exportiert als `default` eine Komponente mit den Seiten des
  Moduls. Der Kern bindet sie unter `/<id>` ein.
- Gebaut wird nur mit den UI-Bausteinen aus `@kern/ui`, siehe
  `docs/ui-regeln.md`.
- Daten kommen nur über die API: `api.get('/module/<id>/...')` aus `@kern/ui`.
  Kein direkter Zugriff auf Datenbank, Geheimnisse oder fremde Dienste aus
  dem Browser.
- Unternehmensdaten nur über `useProfil()`. Die angemeldete Person über
  `useSitzung()`.
- `web/Einstellungen.tsx` exportiert als `default` den Inhalt des
  Admin-Reiters. Speichern über die API des Moduls.

## Backend: `api/`

- `api/<id>.module.ts` exportiert ein NestJS-Modul. Der Kern bindet es
  automatisch ein. Endpunkte liegen unter `/api/module/<id>/...`.
- Jeder Controller ist geschützt:
  `@UseGuards(AnmeldungGuard, ModulGuard)` und `@Modul('<id>')` aus
  `@kern/api`. Ausnahmen gibt es nicht.
- Die angemeldete Person im Controller: `@Person() person: AngemeldetePerson`.
- Eingaben prüfen mit `pruefen(schema, body)` und `z` (zod), beides aus
  `@kern/api`. Bei Fehlern antwortet die API mit verständlichen Meldungen.
- Datenbankzugriff über `PrismaService` aus `@kern/api`.
- Unternehmensdaten über `ProfilService` aus `@kern/api`, Mails über
  `MailService`. Keine eigene Mail-Konfiguration im Modul.
- Einstellungen des Admin-Reiters über
  `EinstellungenService.modul('<id>', standardwerte)` aus `@kern/api`.
  Gespeichert werden sie vom Kern, wenn der Admin-Reiter speichert.
- Hochgeladene Dateien über `DateienService` aus `@kern/api`, Bereich
  gleich der Modul-`id`.
- Alle diese Dienste stehen in jedem Modul bereit. Das NestJS-Modul muss
  dafür nichts importieren.

```ts
import { Body, Controller, Get, Injectable, Module, Post, UseGuards } from '@nestjs/common';
import { AnmeldungGuard, Modul, ModulGuard, Person, PrismaService, pruefen, z } from '@kern/api';
import type { AngemeldetePerson } from '@kern/api';

const neueAufgabe = z.object({ titel: z.string().trim().min(1).max(200) });

@Controller('module/aufgaben')
@UseGuards(AnmeldungGuard, ModulGuard)
@Modul('aufgaben')
export class AufgabenController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  liste() {
    return this.prisma.aufgabenAufgabe.findMany({ orderBy: { erstelltAm: 'desc' } });
  }

  @Post()
  anlegen(@Body() body: unknown, @Person() person: AngemeldetePerson) {
    const daten = pruefen(neueAufgabe, body);
    return this.prisma.aufgabenAufgabe.create({ data: { ...daten, erstelltVon: person.id } });
  }
}

@Module({ controllers: [AufgabenController] })
export class AufgabenModul {}
```
- Geheimnisse (z. B. Schlüssel eines KI-Anbieters) nur aus
  Umgebungsvariablen mit dem Präfix `MODUL_<ID>_`, eingetragen in Coolify
  und erklärt in `.env.example`.

## Daten: `api/daten.prisma`

- Tabellen eines Moduls heißen `<Id><Name>` im Schema und
  `modul_<id>_<name>` in der Datenbank (`@@map`), damit sie eindeutig einem
  Modul zuzuordnen sind.
- Ein Modul liest und schreibt nur **eigene** Tabellen. Bezüge auf Nutzende
  über deren `id`.
- Jede Änderung am Datenmodell ist eine Migration (`npm run db:migration`),
  committet mit dem Code.
- Daten löschen nur mit Bestätigung in der Oberfläche. Tabellen eines Moduls
  werden nie ohne ausdrückliche Bestätigung der Person entfernt.

## Gemeinsame Objekte (`stelltBereit`)

Ein Modul kann Objekte für andere führen, z. B. Fahrzeuge für ein Modul zur
Vermietung. Es trägt sie unter `stelltBereit` ein und bietet sie über einen
Service in `api/<id>.oeffentlich.ts` an. Andere Module lesen sie nur über
diesen Service, nie direkt aus den Tabellen. So bleibt klar, wem ein Objekt
gehört.

## Änderungshistorie: `HISTORIE.md`

Bei jeder Änderung schreibt Claude oben einen Satz in Alltagssprache dazu.
Die Historie ist im Modul sichtbar.

```markdown
# Änderungshistorie

- 8. November 2026: Export als Excel ergänzt
- 3. November 2026: Modul angelegt
```

Entsperrungen stehen mit Grund ebenfalls dort.

## Sperre: `sperre.json`

Ein fertiges Modul kann gesperrt werden, damit es nicht „nebenbei“
weiterentwickelt wird.

```json
{
  "gesperrtAm": "2026-11-08",
  "pruefsumme": "<wird von npm run module:sperren berechnet>"
}
```

- `npm run module:sperren -- <id>` legt die Datei an.
- `npm run pruefen` schlägt fehl, wenn sich eine Datei eines gesperrten
  Moduls geändert hat.
- Entsperren nur bewusst über `/modul-entsperren` mit Grund.
- Einzige Ausnahme: eine bekannte Sicherheitslücke. Sie wird behoben, der
  Grund steht in `HISTORIE.md`, danach wird neu gesperrt.

## Was `npm run pruefen` an Modulen prüft

- Manifest vollständig, `id` gleich Ordnername, Rollen und Icon gültig
- `web/index.tsx` vorhanden, `web/Einstellungen.tsx` genau dann, wenn
  `adminReiter` gesetzt ist
- `HISTORIE.md` vorhanden und nicht leer
- jeder Controller im Modul trägt `@Modul('<id>')`
- UI-Regeln eingehalten (`docs/ui-regeln.md`)
- gesperrte Module unverändert
