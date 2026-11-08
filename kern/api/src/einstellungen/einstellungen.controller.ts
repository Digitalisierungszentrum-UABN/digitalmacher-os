import { BadRequestException, Body, Controller, ForbiddenException, Get, NotFoundException, Param, Put, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import type { AngemeldetePerson } from '../anmeldung/anfrage';
import { AnmeldungService, Zugang } from '../anmeldung/anmeldung.service';
import { Person, Rollen } from '../anmeldung/dekoratoren';
import { AnmeldungGuard, RollenGuard } from '../anmeldung/guards';
import { ModulRegistryService } from '../module/modul-registry.service';
import { EinstellungenService } from './einstellungen.service';

const zugangSchema = z.object({
  modus: z.enum(['domain', 'einladung']),
  domains: z
    .array(
      z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/, 'Domain ohne @ angeben, z. B. firma.de'),
    )
    .max(20),
});

@Controller('einstellungen')
@UseGuards(AnmeldungGuard)
export class EinstellungenController {
  constructor(
    private readonly einstellungen: EinstellungenService,
    private readonly anmeldung: AnmeldungService,
    private readonly registry: ModulRegistryService,
  ) {}

  @Get('zugang')
  @UseGuards(RollenGuard)
  @Rollen('admin')
  zugang() {
    return this.anmeldung.zugang();
  }

  @Put('zugang')
  @UseGuards(RollenGuard)
  @Rollen('admin')
  zugangSetzen(@Body() body: unknown, @Person() person: AngemeldetePerson): Promise<Zugang> {
    const ergebnis = zugangSchema.safeParse(body);
    if (!ergebnis.success) throw new BadRequestException(ergebnis.error.issues.map((i) => i.message));
    if (ergebnis.data.modus === 'domain' && ergebnis.data.domains.length === 0) {
      throw new BadRequestException('Für den Zugang per Domain mindestens eine Domain angeben.');
    }
    return this.einstellungen.schreiben('kern.zugang', ergebnis.data, person.id);
  }

  /** Einstellungen eines Moduls lesen: alle, die das Modul benutzen dürfen. */
  @Get('modul/:id')
  async modulLesen(@Param('id') id: string, @Person() person: AngemeldetePerson) {
    if (!this.registry.finde(id)) throw new NotFoundException('Modul nicht gefunden');
    if (person.rolle !== 'admin' && !(await this.registry.darfBenutzen(person.id, person.rolle, id))) {
      throw new ForbiddenException('Dieses Modul ist für dich nicht freigegeben.');
    }
    return this.einstellungen.lesen<object>(`modul.${id}`, {});
  }

  /** Einstellungen eines Moduls speichern: im Admin-Reiter des Moduls, nur Admins. */
  @Put('modul/:id')
  @UseGuards(RollenGuard)
  @Rollen('admin')
  modulSchreiben(@Param('id') id: string, @Body() body: unknown, @Person() person: AngemeldetePerson) {
    if (!this.registry.finde(id)) throw new NotFoundException('Modul nicht gefunden');
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      throw new BadRequestException('Einstellungen sind ein Objekt.');
    }
    if (JSON.stringify(body).length > 100_000) throw new BadRequestException('Einstellungen sind zu groß.');
    return this.einstellungen.schreiben(`modul.${id}`, body, person.id);
  }
}
