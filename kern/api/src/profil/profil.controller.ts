import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { plattformName } from '@kern/vertrag';
import type { Response } from 'express';
import type { AngemeldetePerson } from '../anmeldung/anfrage';
import { Person, Rollen } from '../anmeldung/dekoratoren';
import { AnmeldungGuard, RollenGuard } from '../anmeldung/guards';
import { DateienService } from '../dateien/dateien.service';
import { ProfilService } from './profil.service';

const LOGO_TYPEN: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
};
const VARIANTEN = ['hell', 'dunkel'] as const;
type Variante = (typeof VARIANTEN)[number];

function variante(wert: string): Variante {
  if (!VARIANTEN.includes(wert as Variante)) throw new BadRequestException('Variante ist hell oder dunkel.');
  return wert as Variante;
}

@Controller('profil')
export class ProfilController {
  constructor(
    private readonly profil: ProfilService,
    private readonly dateien: DateienService,
  ) {}

  /** Für die Anmeldeseite: nur, was ohnehin öffentlich ist (Name, Farben, Logo, rechtliche Links). */
  @Get('oeffentlich')
  async oeffentlich() {
    const p = await this.profil.lesen();
    return {
      name: plattformName(p),
      unternehmen: p.identitaet.name,
      erscheinungsbild: p.erscheinungsbild,
      ansprache: { form: p.ansprache.form },
      rechtliches: { impressum: p.rechtliches.impressum, datenschutz: p.rechtliches.datenschutz },
    };
  }

  @Get()
  @UseGuards(AnmeldungGuard)
  lesen() {
    return this.profil.lesen();
  }

  @Put()
  @UseGuards(AnmeldungGuard, RollenGuard)
  @Rollen('admin')
  schreiben(@Body() body: unknown, @Person() person: AngemeldetePerson) {
    return this.profil.schreiben(body, person.id);
  }

  @Get('logo/:variante')
  async logo(@Param('variante') v: string, @Res() antwort: Response) {
    const name = `logo-${variante(v)}`;
    for (const [typ, endung] of Object.entries(LOGO_TYPEN)) {
      try {
        const inhalt = await this.dateien.lesen('kern', `${name}.${endung}`);
        antwort.setHeader('Content-Type', typ);
        antwort.setHeader('Cache-Control', 'public, max-age=300');
        // SVG kann Skripte enthalten. Direkt aufgerufen darf es nichts ausführen.
        antwort.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox");
        antwort.setHeader('X-Content-Type-Options', 'nosniff');
        antwort.send(inhalt);
        return;
      } catch {
        // nächste Endung versuchen
      }
    }
    antwort.status(404).json({ statusCode: 404, message: 'Kein Logo hinterlegt' });
  }

  @Post('logo/:variante')
  @UseGuards(AnmeldungGuard, RollenGuard)
  @Rollen('admin')
  @UseInterceptors(FileInterceptor('datei', { limits: { fileSize: 2 * 1024 * 1024 } }))
  async logoHochladen(
    @Param('variante') v: string,
    @UploadedFile() datei: Express.Multer.File | undefined,
    @Person() person: AngemeldetePerson,
  ) {
    const art = variante(v);
    if (!datei) throw new BadRequestException('Keine Datei erhalten.');
    const endung = LOGO_TYPEN[datei.mimetype];
    if (!endung) throw new BadRequestException('Erlaubt sind PNG, JPG, WebP und SVG.');
    for (const andere of Object.values(LOGO_TYPEN)) await this.dateien.loeschen('kern', `logo-${art}.${andere}`);
    await this.dateien.speichern('kern', `logo-${art}.${endung}`, datei.buffer);
    return this.profil.aendern((p) => {
      p.erscheinungsbild[art === 'hell' ? 'logoHell' : 'logoDunkel'] = true;
    }, person.id);
  }

  @Delete('logo/:variante')
  @UseGuards(AnmeldungGuard, RollenGuard)
  @Rollen('admin')
  async logoLoeschen(@Param('variante') v: string, @Person() person: AngemeldetePerson) {
    const art = variante(v);
    for (const endung of Object.values(LOGO_TYPEN)) await this.dateien.loeschen('kern', `logo-${art}.${endung}`);
    return this.profil.aendern((p) => {
      p.erscheinungsbild[art === 'hell' ? 'logoHell' : 'logoDunkel'] = false;
    }, person.id);
  }

  @Get('vorschlaege')
  @UseGuards(AnmeldungGuard, RollenGuard)
  @Rollen('admin')
  vorschlaege() {
    return this.profil.offeneVorschlaege();
  }

  @Post('vorschlaege/:id/uebernehmen')
  @UseGuards(AnmeldungGuard, RollenGuard)
  @Rollen('admin')
  uebernehmen(@Param('id') id: string, @Person() person: AngemeldetePerson) {
    return this.profil.vorschlagUebernehmen(id, person.id);
  }

  @Post('vorschlaege/:id/verwerfen')
  @UseGuards(AnmeldungGuard, RollenGuard)
  @Rollen('admin')
  async verwerfen(@Param('id') id: string, @Person() person: AngemeldetePerson) {
    await this.profil.vorschlagVerwerfen(id, person.id);
    return { ok: true };
  }
}
