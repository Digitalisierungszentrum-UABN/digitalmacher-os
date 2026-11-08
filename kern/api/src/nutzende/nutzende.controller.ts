import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import type { AngemeldetePerson } from '../anmeldung/anfrage';
import { Person, Rollen } from '../anmeldung/dekoratoren';
import { AnmeldungGuard, RollenGuard } from '../anmeldung/guards';
import { pruefen } from '../werkzeuge/pruefen';
import { NutzendeService } from './nutzende.service';

const rolle = z.enum(['team', 'leitung', 'admin']);
const einladung = z.object({
  email: z.string().trim().toLowerCase().email('Bitte eine gültige Mailadresse angeben'),
  name: z.string().trim().max(120).optional(),
  rolle,
});
const aenderung = z.object({
  name: z.string().trim().max(120).nullable().optional(),
  rolle: rolle.optional(),
  aktiv: z.boolean().optional(),
});

@Controller()
@UseGuards(AnmeldungGuard)
export class NutzendeController {
  constructor(private readonly nutzende: NutzendeService) {}

  /** Das Team für alle Angemeldeten: Name, Mail, Rolle der aktiven Personen. */
  @Get('team')
  team() {
    return this.nutzende.team();
  }

  @Get('nutzende')
  @UseGuards(RollenGuard)
  @Rollen('admin')
  alle() {
    return this.nutzende.alle();
  }

  @Post('nutzende')
  @UseGuards(RollenGuard)
  @Rollen('admin')
  einladen(@Body() body: unknown, @Person() person: AngemeldetePerson) {
    return this.nutzende.einladen(pruefen(einladung, body), person.id);
  }

  @Patch('nutzende/:id')
  @UseGuards(RollenGuard)
  @Rollen('admin')
  aendern(@Param('id') id: string, @Body() body: unknown, @Person() person: AngemeldetePerson) {
    return this.nutzende.aendern(id, pruefen(aenderung, body), person.id);
  }

  @Post('nutzende/:id/abmelden')
  @UseGuards(RollenGuard)
  @Rollen('admin')
  abmelden(@Param('id') id: string, @Person() person: AngemeldetePerson) {
    return this.nutzende.ueberallAbmelden(id, person.id);
  }
}
