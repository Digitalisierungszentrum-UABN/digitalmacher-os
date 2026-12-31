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
  PLAN.md                bestätigter Plan mit Akzeptanzkriterien (bei neuen Modulen)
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
  bietetAn: [
    {
      name: 'aufgabe.anlegen',
      beschreibung: 'Legt eine Aufgabe an, mit Link zurück zur Quelle.',
      eingabe: { titel: { typ: 'text', pflicht: true }, faelligAm: { typ: 'datum' } },
      antwort: { id: { typ: 'text', pflicht: true }, link: { typ: 'text', pflicht: true } },
      ohnePerson: true,
    },
  ],
  meldet: [{ name: 'aufgabe.erledigt', beschreibung: 'Eine Aufgabe wurde als erledigt markiert.', daten: { id: { typ: 'text', pflicht: true } } }],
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
| `adminReiter` | nein | Titel des eigenen Reiters im Admin. Dann ist `web/Einstellungen.tsx` Pflicht. Der **einzige** Ort für Einstellungen des Moduls |
| `liest` | ja | was das Modul aus den Einstellungen der Plattform liest, z. B. `profil.ansprache`, `profil.plattform`, `team`. Leere Liste, wenn nichts |
| `bietetAn` | nein | Schnittstellen, die das Modul anderen anbietet, mit Beschreibung, Eingabe und Antwort. Siehe „Verbindungen zwischen Modulen“ |
| `nutzt` | nein | Namen von Schnittstellen anderer Module, die das Modul nutzt, wenn sie installiert sind, z. B. `aufgabe.anlegen` |
| `meldet` | nein | Ereignisse, die das Modul meldet, mit Beschreibung und Daten, z. B. `aufgabe.erledigt` |
| `hoert` | nein | Namen von Ereignissen anderer Module, auf die das Modul reagiert |
| `stelltBereit` | veraltet | früher: Objekte für andere Module. Heute als Schnittstelle zum Lesen anbieten, z. B. `fahrzeug.liste` |
| `nachvollziehbarkeit` | ja | `alle`, `einstellungen` oder `keine`, nach der Entscheidung in `docs/plattform.md` |

Das Manifest enthält nur Daten, keinen Code und keine Komponenten. Es wird
von Frontend und Backend gleichermaßen gelesen.

## Rollen und Freigaben

- Rollen beschreiben Rechte, keine Hierarchie:
  - `team`: Mitarbeitende, die Module benutzen
  - `leitung`: wie `team`, dazu Auswertungen, die das Modul ausdrücklich für die Leitung vorsieht. Einstellungen gibt es nur im Admin
  - `admin`: verwaltet Plattform, Nutzende und Freigaben
- **Rolle = Voreinstellung, Person = Ausnahme.** `standardRollen` legt fest,
  wer ein Modul benutzen darf. Im Admin kann eine einzelne Person zusätzlich
  freigeschaltet oder ausgeschlossen werden.
- **Geschützt wird im Backend.** Jeder Endpunkt eines Moduls trägt die
  Modul-Prüfung (`@Modul('<id>')`). Die Navigation blendet nur aus, sie
  schützt nichts.
- Freigaben regeln, wer ein Modul **benutzen** darf (Admin → Module →
  Freigaben). Die Sperre regelt, ob es **weiterentwickelt** werden darf.
  Admin → Module → Übersicht zeigt beides je Modul: gesperrt seit wann oder
  in Arbeit, welche Rollen und wie viele Personen Zugriff haben, die
  Verbindungen und die letzte Änderung aus `HISTORIE.md`.

## Frontend: `web/`

- `web/index.tsx` exportiert als `default` eine Komponente mit den Seiten des
  Moduls. Der Kern bindet sie unter `/<id>` ein.
- Gebaut wird nur mit den UI-Bausteinen aus `@kern/ui`, siehe
  `docs/ui-regeln.md`.
- Daten kommen nur über die API: `api.get('/module/<id>/...')` aus `@kern/ui`.
  Kein direkter Zugriff auf Datenbank, Geheimnisse oder fremde Dienste aus
  dem Browser.
- Einstellungen der Plattform (Name, Ansprache, Farben, Logo, rechtliche
  Links) nur über `useProfil()`. Die angemeldete Person über
  `useSitzung()`.
- Texte schreibt Claude nach `gestaltung/unternehmen.md` (Ton, Begriffe)
  fest ins Modul.
- **Aufbau nach `docs/ui-regeln.md`, „Aufbau eines Moduls“:** Arbeitsbereiche
  als Reiter, nie untereinander; Einträge klappen in der Liste auf, nie auf
  einer eigenen Seite. Eingaben immer in einem `Formular`: Es hält Speichern
  in Sicht und warnt vor ungespeicherten Änderungen.
- **Einstellungen nur im Admin-Reiter.** Was festlegt, wie das Modul
  arbeitet (Kategorien, Vorlagen, Fristen, Schwellwerte, Empfänger, Texte),
  steht in `web/Einstellungen.tsx` und ist nur für Admins sichtbar. Im Modul
  selbst gibt es keine Seite, keinen Reiter und keinen Dialog
  „Einstellungen“, auch nicht für die Leitung. `npm run pruefen` meldet das
  als Fehler.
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
- Einstellungen der Plattform über `ProfilService` aus `@kern/api`, Mails über
  `MailService`. Keine eigene Mail-Konfiguration im Modul.
- Einstellungen des Admin-Reiters über
  `EinstellungenService.modul('<id>', standardwerte)` aus `@kern/api`.
  Gespeichert werden sie vom Kern, wenn der Admin-Reiter speichert.
- Hochgeladene Dateien über `DateienService` aus `@kern/api`, Bereich
  gleich der Modul-`id`. Upload mit `FileInterceptor` aus
  `@nestjs/platform-express`, Größe begrenzen, Dateityp prüfen:
  ```ts
  @Post(':id/datei')
  @UseInterceptors(FileInterceptor('datei', { limits: { fileSize: 10 * 1024 * 1024 } }))
  async hochladen(@Param('id') id: string, @UploadedFile() datei: Express.Multer.File | undefined) {
    if (!datei) throw new BadRequestException('Keine Datei erhalten.');
    if (datei.mimetype !== 'application/pdf') throw new BadRequestException('Erlaubt sind nur PDF-Dateien.');
    await this.dateien.speichern('<id>', `${id}.pdf`, datei.buffer);
    return { ok: true };
  }
  ```
  Im Frontend: Baustein `Datei` aus `@kern/ui`, gesendet als `FormData`
  mit `api.post`.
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

## Verbindungen zwischen Modulen

Module arbeiten zusammen, ohne Code voneinander zu importieren und ohne in
fremde Tabellen zu greifen. Jedes Modul bleibt Herr seiner Daten. Es gibt
genau zwei Wege, beide laufen über den Kern:

| Weg | Wofür | Beispiel |
|---|---|---|
| **Schnittstelle** (`bietetAn`, `nutzt`) | ein Modul fragt ein anderes oder lässt es etwas tun | Datenschutz legt eine Aufgabe an; Vermietung liest die Fahrzeuge aus dem Fahrzeugstamm |
| **Ereignis** (`meldet`, `hoert`) | ein Modul sagt Bescheid, dass etwas passiert ist, andere reagieren | Aufgaben meldet „erledigt“, Datenschutz hakt den Prüfpunkt ab |

**Vor jedem neuen Modul `docs/schnittstellen.md` lesen.** Dort stehen alle
Schnittstellen und Ereignisse mit ihren Feldern, erzeugt von
`npm run pruefen`.

### Schnittstellen

**Anbieten** (Modul Aufgaben):
```ts
// modul.ts: beschreiben, damit andere wissen, was sie mitgeben und zurückbekommen
bietetAn: [{
  name: 'aufgabe.anlegen',
  beschreibung: 'Legt eine Aufgabe an, mit Link zurück zur Quelle.',
  eingabe: {
    titel: { typ: 'text', pflicht: true },
    faelligAm: { typ: 'datum', beschreibung: 'JJJJ-MM-TT' },
    herkunftLink: { typ: 'text' },
  },
  antwort: { id: { typ: 'text', pflicht: true }, link: { typ: 'text', pflicht: true } },
  ohnePerson: true,   // auch aus dem Zeitplan eines anderen Moduls
}],

// api/aufgaben.module.ts, im Service
onModuleInit() {
  this.schnittstellen.anbieten('aufgaben', 'aufgabe.anlegen', async (eingabe, person, aufrufer) => {
    const daten = pruefen(schema, eingabe);          // Eingaben prüft das anbietende Modul
    const aufgabe = await this.anlegen(daten, person?.id ?? `modul:${aufrufer.id}`, aufrufer);
    return { id: aufgabe.id, link: `/aufgaben/${aufgabe.id}` };
  });
}
```

Feldtypen: `text`, `zahl`, `datum`, `ja-nein`, `liste`, `objekt`. Sie
beschreiben, was gemeint ist. Geprüft wird die Eingabe im anbietenden Modul
mit `pruefen()`.

**Nutzen** (Modul Datenschutz):
```ts
// modul.ts
nutzt: ['aufgabe.anlegen'],

// Backend, mit der angemeldeten Person
const aufgabe = await this.schnittstellen.aufrufen<{ id: string; link: string }>(
  'datenschutz', 'aufgabe.anlegen',
  { titel: 'AVV mit Muster GmbH prüfen', faelligAm: '2026-12-01', herkunftLink: `/datenschutz/dienstleister/${id}` },
  person,
);

// Frontend: Teil nur zeigen, wenn es die Schnittstelle gibt
const aufgabenDa = useSchnittstelle('aufgabe.anlegen');
{aufgabenDa ? <Knopf onClick={…}>Als Aufgabe anlegen</Knopf> : null}
```

**Lesen** geht genauso: Ein Modul, das Objekte für andere führt (Fahrzeuge,
Kontakte, Räume), bietet z. B. `fahrzeug.liste` oder `kontakt.suchen` an und
gibt nur die Felder heraus, die es unter `antwort` beschreibt. Das ersetzt
das frühere `stelltBereit` mit `<id>.oeffentlich.ts`.

### Ohne angemeldete Person: Zeitplan

Manches soll ohne Klick passieren, z. B. jeden Morgen Fristen prüfen und
dafür Aufgaben anlegen. Dafür gibt es den Zeitplan des Kerns und den Aufruf
ohne Person:

```ts
onModuleInit() {
  this.zeitplan.taeglich('datenschutz', 'fristen-pruefen', '06:00', async () => {
    if (!this.schnittstellen.installiert('aufgabe.anlegen')) return;
    for (const vertrag of await this.baldAblaufende()) {
      const aufgabe = await this.schnittstellen.aufrufenOhnePerson<{ id: string }>(
        'datenschutz', 'aufgabe.anlegen', { titel: `${vertrag.name} läuft aus`, herkunftLink: `/datenschutz/vertraege/${vertrag.id}` },
      );
      await this.prisma.datenschutzVertrag.update({ where: { id: vertrag.id }, data: { aufgabeId: aufgabe.id } });
    }
  });
}
```

- Läuft einmal am Tag ab der Uhrzeit (deutsche Zeit). War die Plattform zu
  der Zeit aus, holt sie den Lauf nach. Ein Tag wird nie zweimal gestartet.
- `aufrufenOhnePerson` geht nur bei Schnittstellen mit `ohnePerson: true`.
  Das anbietende Modul bekommt dann `person = null` und entscheidet selbst,
  was erlaubt ist. Es vermerkt das aufrufende Modul als Urheber, z. B.
  `erstelltVon: 'modul:datenschutz'`.
- Nichts doppelt anlegen: merken, was schon angelegt ist (im Beispiel die
  `aufgabeId` am Vertrag), und nur Neues anlegen.

### Ereignisse

**Melden** (Modul Aufgaben), nachdem die Änderung gespeichert ist:
```ts
// modul.ts
meldet: [{
  name: 'aufgabe.erledigt',
  beschreibung: 'Eine Aufgabe wurde als erledigt markiert.',
  daten: { id: { typ: 'text', pflicht: true }, herkunftModul: { typ: 'text' }, erledigtAm: { typ: 'datum', pflicht: true } },
}],

// Backend
this.ereignisse.melden('aufgaben', 'aufgabe.erledigt', { id, herkunftModul, erledigtAm }, person);
```

**Hören** (Modul Datenschutz):
```ts
// modul.ts
hoert: ['aufgabe.erledigt'],

// Backend, im Service
onModuleInit() {
  this.ereignisse.hoeren('datenschutz', 'aufgabe.erledigt', async (daten: { id: string; herkunftModul: string | null }) => {
    if (daten.herkunftModul !== 'datenschutz') return;           // nur eigene Aufgaben
    await this.prisma.datenschutzVertrag.updateMany({ where: { aufgabeId: daten.id }, data: { geprueftAm: new Date() } });
  });
}
```

- Ein hörendes Modul schreibt nur in **eigene** Tabellen. Will es in einem
  anderen Modul etwas ändern, ruft es dessen Schnittstelle auf.
- Zugestellt wird im Hintergrund. Das meldende Modul wartet nicht und
  merkt keine Fehler der Hörenden; die stehen im Log.
- Ereignisse werden nicht gespeichert. Startet die Plattform genau in dem
  Moment neu, geht eines verloren. Ist das nicht verkraftbar, gleicht das
  Modul zusätzlich im Zeitplan ab.

### Zentrale Module: Stammdaten und Klammern

Dinge, die mehrere Werkzeuge brauchen, pflegt genau ein Modul für alle:

| Art | Beispiele | Andere Module … |
|---|---|---|
| **Stammdaten** | Kunden, Kontakte, Lieferanten, Fahrzeuge, Objekte, Artikel | lesen sie über `kunde.suchen`, `kunde.details` und speichern nur die id |
| **Klammern** | Projekte, Aufträge, Vorgänge | hängen eigene Einträge daran (Angebot zum Projekt) und speichern die id; das zentrale Modul kann über Ereignisse erfahren, was dazugekommen ist |

Ein Modul speichert von fremden Stammdaten nur die id (z. B. `kundeId`),
keine Kopie von Name oder Adresse. Angezeigt wird, was die Schnittstelle
liefert. Ausnahme: Belege, die einen Stand festhalten müssen (Rechnung,
Vertrag, Protokoll), speichern die Angaben zum Zeitpunkt zusätzlich.
Mitarbeitende sind das Team im Kern, nie eine eigene Tabelle.

### Regeln

- Namen in der Form `objekt.taetigkeit`, klein, z. B. `aufgabe.anlegen`,
  `kontakt.suchen`, `aufgabe.erledigt`. Jede Schnittstelle und jedes
  Ereignis gehört genau einem Modul.
- **Fehlt das andere Modul, bricht nichts:** `useSchnittstelle()` ist
  `false`, der Teil wird ausgeblendet. `aufrufen()` antwortet mit einer
  verständlichen Meldung. Auf Ereignisse eines fehlenden Moduls wartet
  niemand.
- **Rechte:** Ein Aufruf mit Person geht nur, wenn sie das anbietende Modul
  benutzen darf. Das prüft der Kern. Eingaben prüft das anbietende Modul
  selbst, immer.
- **Einmal angeboten, nur noch erweitern.** Neue freiwillige Eingabefelder,
  neue Antwortfelder und neue Schnittstellen sind jederzeit in Ordnung.
  Felder entfernen oder umbenennen, den Typ ändern oder ein Eingabefeld zur
  Pflicht machen bricht andere Module. Stattdessen eine neue Schnittstelle
  anbieten (`aufgabe.anlegen-2`) und die alte weiterlaufen lassen, bis
  niemand sie mehr nutzt. `npm run pruefen` vergleicht dazu mit
  `docs/schnittstellen.json` und stoppt, wenn ein anderes Modul betroffen
  ist. Ist es wirklich gewollt und alle nutzenden Module sind angepasst:
  `npm run pruefen -- --schnittstellen-aendern`.
- Änderungen an Schnittstellen und Ereignissen stehen in der `HISTORIE.md`
  des anbietenden Moduls.
- `docs/schnittstellen.json` und `docs/schnittstellen.md` erzeugt
  `npm run pruefen`. Beide gehören in den Commit. Die Übersicht zeigt auch
  die **Daten der Module**, damit vor jedem neuen Modul und jedem Ausbau
  sichtbar ist, was andere Module schon pflegen.
- **Doppelt gepflegt?** Haben zwei Module Tabellen mit gleichem Namen
  (`Kontakt`, `Kontakte`) oder mindestens zwei gleichen kennzeichnenden
  Feldern (E-Mail, Telefon, Kennzeichen, Adresse …), gibt `npm run pruefen`
  einen Hinweis. Besprochen wird er in `/plattform-check`. Bewusst getrennt
  gelassene Paare stehen in `docs/verbindungen-geprueft.json`.

## Texte für Externe

Die Ansprache der Plattform (du oder Sie, `gestaltung/unternehmen.md` und
Admin → Plattform) gilt für die Bedienung. Texte, die nach außen gehen (Datenschutzerklärung, Mails an
Kundschaft, Dokumente), folgen meist einer anderen Ansprache, oft „Sie“.
Das im Modul getrennt festlegen und im Plan nennen.

## Änderungshistorie: `HISTORIE.md`

Bei jeder Änderung schreibt Claude oben einen Satz in Alltagssprache dazu.
Die Historie ist im Modul sichtbar.

```markdown
# Änderungshistorie

- 8. November 2026: Export als Excel ergänzt
- 3. November 2026: Modul angelegt
```

Entsperrungen stehen mit Grund ebenfalls dort.

## Plan: `PLAN.md`

Die Historie sagt, was geändert wurde. Der Plan sagt, was gewollt war und
woran man erkennt, dass es erfüllt ist. Er entsteht in `/neues-modul`,
sobald die Person den Plan im Chat bestätigt hat, und bleibt im Modul.

- Abschnitte: Gelesen, Worum es geht, Stufen (Minimum, Sinnvoll, Später),
  Recherche, Nicht enthalten, Akzeptanzkriterien, Freigabe, Ausprobiert,
  Änderungen am Plan. Vorlage: `module/_vorlage/PLAN.md`.
- Akzeptanzkriterien in Alltagssprache („Angenommen … Wenn … Dann …“),
  mindestens drei. An ihnen probiert die Person das Modul aus
  (Pflichtpunkt M5), und `/modul-pruefen` prüft das Modul dagegen.
- Ändert sich ein Wunsch, wird erst der Plan angepasst, dann gebaut.
- Module, die es schon vor dem Plan gab, haben keinen. Für sie wird keiner
  nachträglich erfunden.
- Bei gesperrten Modulen gehört `PLAN.md` zur Sperre. „Ausprobiert“ also
  vor dem Sperren ergänzen.

## Sperre: `sperre.json`

Ein fertiges Modul kann gesperrt werden, damit es nicht „nebenbei“
weiterentwickelt wird.

```json
{
  "gesperrtAm": "2026-11-08",
  "pruefsumme": "<wird von npm run modul:sperren berechnet>"
}
```

- `npm run modul:sperren -- <id>` legt die Datei an.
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
- `PLAN.md`, wenn vorhanden: alle Abschnitte ausgefüllt, keine Platzhalter,
  die sechs Dateien unter „Gelesen“ abgehakt, mindestens drei
  Akzeptanzkriterien, Freigabe mit Tag und Name. Geprüft wird die Form,
  nicht der Inhalt
- Verbindungen: Schnittstellen und Ereignisse beschrieben und im Backend
  wirklich angeboten oder gehört, keine doppelt, nichts stillschweigend
  inkompatibel geändert
- jeder Controller im Modul trägt `@Modul('<id>')`
- UI-Regeln eingehalten (`docs/ui-regeln.md`)
- gesperrte Module unverändert
