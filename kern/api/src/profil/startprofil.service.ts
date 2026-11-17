import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PrismaService } from '../datenbank/prisma.service';
import { DateienService } from '../dateien/dateien.service';
import { EinstellungenService } from '../einstellungen/einstellungen.service';
import { PRUEFSTART } from '../konfiguration';
import { ProtokollService } from '../protokoll/protokoll.service';
import { profilSchema } from './profil.schema';

const SCHLUESSEL = 'kern.profil';
const LOGO_ENDUNGEN = ['svg', 'png', 'webp', 'jpg'];

/**
 * Startprofil: Beim allerersten Start übernimmt die Plattform das Profil aus dem Repo
 * (docs/profil.json und Logos aus docs/profil-dateien/). So stimmen Name, Texte und Gestaltung
 * schon bei der ersten Mail. Danach ist das Profil in der Datenbank maßgeblich und wird im Admin
 * gepflegt; die Datei wird nie wieder gelesen, auch wenn sie sich ändert.
 *
 * Ort der Dateien: Umgebungsvariable STARTPROFIL_ORDNER, sonst „docs“ zwei Ebenen über dem
 * Arbeitsverzeichnis der API (im Container /app/docs).
 */
@Injectable()
export class StartprofilService implements OnApplicationBootstrap {
  private readonly logger = new Logger('Startprofil');

  constructor(
    private readonly prisma: PrismaService,
    private readonly einstellungen: EinstellungenService,
    private readonly dateien: DateienService,
    private readonly protokoll: ProtokollService,
  ) {}

  async onApplicationBootstrap() {
    if (PRUEFSTART) return;
    try {
      await this.uebernehmen();
    } catch (fehler) {
      // Ein fehlerhaftes Startprofil darf den Start nie verhindern. Dann gilt das Standardprofil.
      this.logger.error('Startprofil nicht übernommen', fehler as Error);
    }
  }

  private async uebernehmen() {
    const vorhanden = await this.prisma.einstellung.findUnique({ where: { schluessel: SCHLUESSEL } });
    if (vorhanden) return;

    const ordner = process.env.STARTPROFIL_ORDNER ?? resolve(process.cwd(), '../../docs');
    const datei = join(ordner, 'profil.json');
    if (!existsSync(datei)) return;

    const { stand: _stand, ...roh } = JSON.parse(readFileSync(datei, 'utf8')) as Record<string, unknown>;
    const ergebnis = profilSchema.safeParse(roh);
    if (!ergebnis.success) {
      this.logger.warn(`docs/profil.json passt nicht zum Profil: ${ergebnis.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
      return;
    }
    const profil = ergebnis.data;

    for (const variante of ['hell', 'dunkel'] as const) {
      const endung = LOGO_ENDUNGEN.find((e) => existsSync(join(ordner, 'profil-dateien', `logo-${variante}.${e}`)));
      const feld = variante === 'hell' ? 'logoHell' : 'logoDunkel';
      if (endung) {
        await this.dateien.speichern('kern', `logo-${variante}.${endung}`, readFileSync(join(ordner, 'profil-dateien', `logo-${variante}.${endung}`)));
        profil.erscheinungsbild[feld] = true;
      } else {
        profil.erscheinungsbild[feld] = false;
      }
    }

    await this.einstellungen.schreiben(SCHLUESSEL, profil, null);
    await this.protokoll.schreiben('profil.startprofil.uebernommen', null, { name: profil.identitaet.name });
    this.logger.log(`Startprofil „${profil.identitaet.name}“ übernommen`);
  }
}
