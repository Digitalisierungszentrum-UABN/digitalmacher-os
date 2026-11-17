import { BadRequestException, Body, Controller, Delete, Get, Injectable, Module, NotFoundException, OnModuleInit, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AnmeldungGuard, EinstellungenService, EreignisseService, Modul, ModulGuard, NutzendeService, Person, PrismaService, pruefen, SchnittstellenService, z } from '@kern/api';
import type { AngemeldetePerson, Aufrufer } from '@kern/api';

/** Einstellungen aus dem Admin-Reiter „Aufgaben“. */
export interface AufgabenEinstellungen {
  /** Erledigte Aufgaben so viele Tage in der Liste zeigen, danach ausblenden. */
  erledigteTage: number;
}
export const STANDARD_EINSTELLUNGEN: AufgabenEinstellungen = { erledigteTage: 14 };

const datum = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum im Format JJJJ-MM-TT')
  .nullable()
  .optional();

const neueAufgabe = z.object({
  titel: z.string().trim().min(1, 'Titel fehlt').max(200),
  beschreibung: z.string().trim().max(5000).optional(),
  zustaendigId: z.string().nullable().optional(),
  faelligAm: datum,
});

const aenderung = neueAufgabe.partial().extend({ erledigt: z.boolean().optional() });

/** Eingabe der Schnittstelle aufgabe.anlegen: wie eine neue Aufgabe, dazu ein Link zurück zur Quelle. */
const aufgabeVonModul = neueAufgabe.extend({
  herkunftLink: z.string().regex(/^\/[a-z0-9][a-z0-9/_-]*$/, 'Pfad in der Plattform, z. B. /datenschutz/dienstleister/abc').max(300).optional(),
});

@Injectable()
export class AufgabenService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly einstellungen: EinstellungenService,
    private readonly nutzende: NutzendeService,
    private readonly schnittstellen: SchnittstellenService,
    private readonly ereignisse: EreignisseService,
  ) {}

  /**
   * Schnittstelle für andere Module (Manifest: bietetAn, Felder dort beschrieben).
   * Rechte prüft der Kern, Eingaben prüfen wir. Ohne Person (Zeitplan eines Moduls) steht das Modul als Ersteller.
   */
  onModuleInit() {
    this.schnittstellen.anbieten('aufgaben', 'aufgabe.anlegen', async (eingabe: unknown, person: AngemeldetePerson | null, aufrufer: Aufrufer) => {
      const daten = pruefen(aufgabeVonModul, eingabe);
      const aufgabe = await this.anlegen(daten, person?.id ?? `modul:${aufrufer.id}`, {
        herkunft: aufrufer.name,
        herkunftModul: aufrufer.id,
        herkunftLink: daten.herkunftLink ?? null,
      });
      return { id: aufgabe.id, link: `/aufgaben/${aufgabe.id}` };
    });
  }

  async liste() {
    const { erledigteTage } = await this.einstellungen.modul('aufgaben', STANDARD_EINSTELLUNGEN);
    const grenze = new Date(Date.now() - erledigteTage * 24 * 60 * 60 * 1000);
    return this.prisma.aufgabenAufgabe.findMany({
      where: { OR: [{ erledigtAm: null }, { erledigtAm: { gte: grenze } }] },
      orderBy: [{ erledigtAm: { sort: 'asc', nulls: 'first' } }, { faelligAm: { sort: 'asc', nulls: 'last' } }, { erstelltAm: 'desc' }],
    });
  }

  async eine(id: string) {
    const aufgabe = await this.prisma.aufgabenAufgabe.findUnique({ where: { id } });
    if (!aufgabe) throw new NotFoundException('Diese Aufgabe gibt es nicht mehr.');
    return aufgabe;
  }

  /** Zuständig sein kann nur, wer im Team ist. */
  private async zustaendigPruefen(zustaendigId?: string | null) {
    if (!zustaendigId) return;
    const team = await this.nutzende.team();
    if (!team.some((n) => n.id === zustaendigId)) throw new BadRequestException('Die zuständige Person ist nicht im Team.');
  }

  async anlegen(daten: z.infer<typeof neueAufgabe>, erstelltVon: string, quelle?: { herkunft: string; herkunftModul: string; herkunftLink: string | null }) {
    await this.zustaendigPruefen(daten.zustaendigId);
    return this.prisma.aufgabenAufgabe.create({
      data: {
        titel: daten.titel,
        beschreibung: daten.beschreibung || null,
        zustaendigId: daten.zustaendigId || null,
        faelligAm: daten.faelligAm ? new Date(daten.faelligAm) : null,
        erstelltVon,
        herkunft: quelle?.herkunft ?? null,
        herkunftModul: quelle?.herkunftModul ?? null,
        herkunftLink: quelle?.herkunftLink ?? null,
      },
    });
  }

  async aendern(id: string, daten: z.infer<typeof aenderung>, person: AngemeldetePerson) {
    const vorher = await this.eine(id);
    await this.zustaendigPruefen(daten.zustaendigId);
    const aufgabe = await this.prisma.aufgabenAufgabe.update({
      where: { id },
      data: {
        titel: daten.titel,
        beschreibung: daten.beschreibung === undefined ? undefined : daten.beschreibung || null,
        zustaendigId: daten.zustaendigId === undefined ? undefined : daten.zustaendigId || null,
        faelligAm: daten.faelligAm === undefined ? undefined : daten.faelligAm ? new Date(daten.faelligAm) : null,
        erledigtAm: daten.erledigt === undefined ? undefined : daten.erledigt ? new Date() : null,
      },
    });
    // Andere Module erfahren davon, z. B. das Modul, das die Aufgabe angelegt hat (Manifest: meldet).
    if (!vorher.erledigtAm && aufgabe.erledigtAm) {
      this.ereignisse.melden(
        'aufgaben',
        'aufgabe.erledigt',
        { id: aufgabe.id, titel: aufgabe.titel, herkunftModul: aufgabe.herkunftModul, herkunftLink: aufgabe.herkunftLink, erledigtAm: aufgabe.erledigtAm.toISOString().slice(0, 10) },
        person,
      );
    }
    return aufgabe;
  }

  async loeschen(id: string) {
    await this.eine(id);
    await this.prisma.aufgabenAufgabe.delete({ where: { id } });
  }
}

@Controller('module/aufgaben')
@UseGuards(AnmeldungGuard, ModulGuard)
@Modul('aufgaben')
export class AufgabenController {
  constructor(
    private readonly aufgaben: AufgabenService,
    private readonly nutzende: NutzendeService,
  ) {}

  @Get()
  liste() {
    return this.aufgaben.liste();
  }

  /** Wer kann zuständig sein: das Team aus dem Kern, nicht doppelt gehalten. */
  @Get('team')
  team() {
    return this.nutzende.team();
  }

  @Get(':id')
  eine(@Param('id') id: string) {
    return this.aufgaben.eine(id);
  }

  @Post()
  anlegen(@Body() body: unknown, @Person() person: AngemeldetePerson) {
    return this.aufgaben.anlegen(pruefen(neueAufgabe, body), person.id);
  }

  @Patch(':id')
  aendern(@Param('id') id: string, @Body() body: unknown, @Person() person: AngemeldetePerson) {
    return this.aufgaben.aendern(id, pruefen(aenderung, body), person);
  }

  @Delete(':id')
  async loeschen(@Param('id') id: string) {
    await this.aufgaben.loeschen(id);
    return { ok: true };
  }
}

@Module({ providers: [AufgabenService], controllers: [AufgabenController] })
export class AufgabenModul {}
