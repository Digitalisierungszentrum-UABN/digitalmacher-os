import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { Sitzung } from '@kern/vertrag';
import { ModulRegistryService } from '../module/modul-registry.service';
import { SchnittstellenService } from '../schnittstellen/schnittstellen.service';
import type { AngemeldetePerson } from './anfrage';
import { AnmeldungService } from './anmeldung.service';
import { besucherIp } from './bremse';
import { Person } from './dekoratoren';
import { AnmeldungGuard } from './guards';
import { SitzungService } from './sitzung.service';

@Controller('anmeldung')
export class AnmeldungController {
  constructor(
    private readonly anmeldung: AnmeldungService,
    private readonly sitzung: SitzungService,
    private readonly registry: ModulRegistryService,
    private readonly schnittstellen: SchnittstellenService,
  ) {}

  @Post('anfordern')
  @HttpCode(200)
  async anfordern(@Body() body: { email?: unknown }, @Req() anfrage: Request) {
    await this.anmeldung.anfordern(body?.email, besucherIp(anfrage.headers, anfrage.ip));
    return { ok: true, hinweis: 'Wenn diese Adresse Zugang hat, ist ein Code unterwegs.' };
  }

  @Post('einloesen')
  @HttpCode(200)
  async einloesen(
    @Body() body: { email?: unknown; code?: unknown; token?: unknown },
    @Req() anfrage: Request,
    @Res({ passthrough: true }) antwort: Response,
  ) {
    const person = await this.anmeldung.einloesen(body ?? {}, besucherIp(anfrage.headers, anfrage.ip));
    await this.sitzung.setzen(antwort, { nutzerId: person.id, version: person.sitzungVersion });
    return { ok: true };
  }

  @Post('abmelden')
  @HttpCode(200)
  async abmelden(@Req() anfrage: Request, @Res({ passthrough: true }) antwort: Response) {
    // Nicht nur das Cookie löschen: Das Token selbst wird ungültig, auch wenn es kopiert wurde
    // (Sicherheitsprüfung 17.11.2026). Folge: Abmelden beendet die Sitzungen auf allen Geräten.
    const daten = await this.sitzung.lesen(anfrage);
    if (daten) await this.anmeldung.sitzungenBeenden(daten.nutzerId, daten.version);
    this.sitzung.beenden(antwort);
    return { ok: true };
  }

  @Get('ich')
  @UseGuards(AnmeldungGuard)
  async ich(@Person() person: AngemeldetePerson): Promise<Sitzung> {
    const module = await this.registry.freigegebene(person.id, person.rolle);
    return { ...person, module, schnittstellen: await this.schnittstellen.fuer(person, module) };
  }
}
