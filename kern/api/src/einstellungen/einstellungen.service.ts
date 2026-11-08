import { Injectable } from '@nestjs/common';
import { PrismaService } from '../datenbank/prisma.service';
import { ProtokollService } from '../protokoll/protokoll.service';

/**
 * Einstellungen als Schlüssel → JSON.
 * Kern: "kern.<name>", Module: "modul.<id>" (gepflegt im Admin-Reiter des Moduls).
 */
@Injectable()
export class EinstellungenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly protokoll: ProtokollService,
  ) {}

  async lesen<T>(schluessel: string, standard: T): Promise<T> {
    const eintrag = await this.prisma.einstellung.findUnique({ where: { schluessel } });
    if (!eintrag) return standard;
    if (isObjekt(standard) && isObjekt(eintrag.wert)) {
      return { ...standard, ...(eintrag.wert as object) } as T;
    }
    return eintrag.wert as T;
  }

  async schreiben<T>(schluessel: string, wert: T, nutzerId: string | null): Promise<T> {
    await this.prisma.einstellung.upsert({
      where: { schluessel },
      create: { schluessel, wert: wert as object, geaendertVon: nutzerId },
      update: { wert: wert as object, geaendertVon: nutzerId },
    });
    await this.protokoll.schreiben('einstellung.geaendert', nutzerId, { schluessel });
    return wert;
  }

  /** Einstellungen eines Moduls (Admin-Reiter). */
  modul<T extends object>(modulId: string, standard: T): Promise<T> {
    return this.lesen(`modul.${modulId}`, standard);
  }
}

function isObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === 'object' && wert !== null && !Array.isArray(wert);
}
