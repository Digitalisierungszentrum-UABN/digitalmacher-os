import { Body, Controller, Delete, Get, Module, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AnmeldungGuard, Modul, ModulGuard, Person, PrismaService, pruefen, z } from '@kern/api';
import type { AngemeldetePerson } from '@kern/api';

// Backend des Moduls. Jeder Controller: AnmeldungGuard, ModulGuard und @Modul('<id>').
// Ohne eigene Daten und Endpunkte: Ordner api/ löschen.

const eintragSchema = z.object({
  name: z.string().trim().min(1, 'Name fehlt').max(200),
});

@Controller('module/vorlage')
@UseGuards(AnmeldungGuard, ModulGuard)
@Modul('vorlage')
export class VorlageController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  liste() {
    return this.prisma.vorlageEintrag.findMany({ orderBy: { erstelltAm: 'desc' } });
  }

  @Get(':id')
  async einer(@Param('id') id: string) {
    const eintrag = await this.prisma.vorlageEintrag.findUnique({ where: { id } });
    if (!eintrag) throw new NotFoundException('Diesen Eintrag gibt es nicht mehr.');
    return eintrag;
  }

  @Post()
  anlegen(@Body() body: unknown, @Person() person: AngemeldetePerson) {
    return this.prisma.vorlageEintrag.create({ data: { ...pruefen(eintragSchema, body), erstelltVon: person.id } });
  }

  @Patch(':id')
  async aendern(@Param('id') id: string, @Body() body: unknown) {
    await this.einer(id);
    return this.prisma.vorlageEintrag.update({ where: { id }, data: pruefen(eintragSchema.partial(), body) });
  }

  @Delete(':id')
  async loeschen(@Param('id') id: string) {
    await this.einer(id);
    await this.prisma.vorlageEintrag.delete({ where: { id } });
    return { ok: true };
  }
}

@Module({ controllers: [VorlageController] })
export class VorlageModul {}
