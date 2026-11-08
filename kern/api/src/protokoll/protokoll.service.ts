import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../datenbank/prisma.service';

/** Hält Änderungen an Zugängen und Admin-Einstellungen fest. Sichtbar im Admin unter „Sicherheit“. */
@Injectable()
export class ProtokollService {
  private readonly logger = new Logger('Protokoll');

  constructor(private readonly prisma: PrismaService) {}

  async schreiben(aktion: string, nutzerId: string | null, details?: Record<string, unknown>) {
    try {
      await this.prisma.adminProtokoll.create({
        data: { aktion, nutzerId, details: details as object | undefined },
      });
    } catch (fehler) {
      // Das Protokoll darf eine Handlung nie verhindern.
      this.logger.error(`Protokoll konnte nicht geschrieben werden: ${aktion}`, fehler as Error);
    }
  }

  letzte(anzahl = 50) {
    return this.prisma.adminProtokoll.findMany({ orderBy: { zeitpunkt: 'desc' }, take: anzahl });
  }
}
