import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { Rollen } from '../anmeldung/dekoratoren';
import { AnmeldungGuard, RollenGuard } from '../anmeldung/guards';
import { PrismaService } from '../datenbank/prisma.service';
import { ProtokollService } from '../protokoll/protokoll.service';

export const PLATTFORM_STAND_TOKEN = 'kern:plattform-stand';

/**
 * Bereich „Sicherheit“ im Admin. Nicht abschaltbar.
 * Backup, Restore-Test und Sicherheitshinweise stehen in docs/plattform.md und werden beim Build
 * eingelesen (Stand des letzten Ausrollens). Zugänge und Anmeldungen kommen aus der Datenbank.
 */
@Controller('sicherheit')
@UseGuards(AnmeldungGuard, RollenGuard)
@Rollen('admin')
export class SicherheitController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly protokoll: ProtokollService,
    @Inject(PLATTFORM_STAND_TOKEN) private readonly stand: unknown,
  ) {}

  @Get()
  async uebersicht() {
    const seit = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [admins, fehlversuche, ohneZugang, protokoll] = await Promise.all([
      this.prisma.nutzer.count({ where: { rolle: 'admin', aktiv: true } }),
      this.prisma.adminProtokoll.count({ where: { aktion: 'anmeldung.code-falsch', zeitpunkt: { gte: seit } } }),
      this.prisma.adminProtokoll.count({ where: { aktion: 'anmeldung.ohne-zugang', zeitpunkt: { gte: seit } } }),
      this.protokoll.letzte(30),
    ]);
    return {
      stand: this.stand,
      version: {
        commit: process.env.SOURCE_COMMIT?.slice(0, 12) || null,
        node: process.version,
      },
      zugaenge: { admins, fehlversuche24h: fehlversuche, anfragenOhneZugang24h: ohneZugang },
      protokoll,
    };
  }
}
