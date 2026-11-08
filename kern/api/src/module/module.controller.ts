import { BadRequestException, Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import type { AngemeldetePerson } from '../anmeldung/anfrage';
import { Person, Rollen } from '../anmeldung/dekoratoren';
import { AnmeldungGuard, RollenGuard } from '../anmeldung/guards';
import { PrismaService } from '../datenbank/prisma.service';
import { ProtokollService } from '../protokoll/protokoll.service';
import { ModulRegistryService } from './modul-registry.service';

const freigabe = z.object({
  nutzerId: z.string().min(1),
  modulId: z.string().min(1),
  /** true/false: Ausnahme für diese Person. null: Ausnahme entfernen, Rollenvoreinstellung gilt. */
  erlaubt: z.boolean().nullable(),
});

@Controller()
@UseGuards(AnmeldungGuard)
export class ModuleController {
  constructor(
    private readonly registry: ModulRegistryService,
    private readonly prisma: PrismaService,
    private readonly protokoll: ProtokollService,
  ) {}

  /** Alle Module mit Manifest. Was die Person benutzen darf, steht in /anmeldung/ich. */
  @Get('module')
  module() {
    return this.registry.alle();
  }

  @Get('freigaben')
  @UseGuards(RollenGuard)
  @Rollen('admin')
  async freigaben() {
    const nutzende = await this.prisma.nutzer.findMany({
      where: { aktiv: true },
      select: { id: true, email: true, name: true, rolle: true, freigaben: true },
      orderBy: { email: 'asc' },
    });
    return {
      module: this.registry.alle(),
      nutzende: nutzende.map(({ freigaben, ...n }) => ({
        ...n,
        ausnahmen: Object.fromEntries(freigaben.map((f) => [f.modulId, f.erlaubt])),
      })),
    };
  }

  @Put('freigaben')
  @UseGuards(RollenGuard)
  @Rollen('admin')
  async freigabeSetzen(@Body() body: unknown, @Person() person: AngemeldetePerson) {
    const ergebnis = freigabe.safeParse(body);
    if (!ergebnis.success) throw new BadRequestException('Ungültige Freigabe.');
    const { nutzerId, modulId, erlaubt } = ergebnis.data;
    if (!this.registry.finde(modulId)) throw new BadRequestException('Unbekanntes Modul.');
    if (erlaubt === null) {
      await this.prisma.modulFreigabe.deleteMany({ where: { nutzerId, modulId } });
    } else {
      await this.prisma.modulFreigabe.upsert({
        where: { nutzerId_modulId: { nutzerId, modulId } },
        create: { nutzerId, modulId, erlaubt },
        update: { erlaubt },
      });
    }
    await this.protokoll.schreiben('freigabe.geaendert', person.id, { nutzerId, modulId, erlaubt });
    return { ok: true };
  }
}
