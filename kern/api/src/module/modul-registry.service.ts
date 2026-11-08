import { Inject, Injectable } from '@nestjs/common';
import type { Modul, Rolle } from '@kern/vertrag';
import { PrismaService } from '../datenbank/prisma.service';

/** Token für die Manifeste aller Module. Gesetzt in app.module.ts aus der erzeugten Liste. */
export const MANIFESTE = 'kern:manifeste';

/**
 * Kennt alle Module (aus den Manifesten, eingesammelt von scripts/module-einsammeln.mjs)
 * und entscheidet, wer welches Modul benutzen darf.
 * Rolle = Voreinstellung (standardRollen), Person = Ausnahme (Tabelle modul_freigabe).
 *
 * Wichtig: Kein Dienst des Kerns importiert src/generiert/module.ts. Sonst entsteht ein Kreis
 * (Modul → @kern/api → Kern → Modulliste → Modul).
 */
@Injectable()
export class ModulRegistryService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(MANIFESTE) private readonly manifeste: readonly Modul[],
  ) {}

  alle(): readonly Modul[] {
    return this.manifeste;
  }

  finde(id: string): Modul | undefined {
    return this.manifeste.find((m) => m.id === id);
  }

  /** Ids aller Module, die eine Person benutzen darf. */
  async freigegebene(nutzerId: string, rolle: Rolle): Promise<string[]> {
    const ausnahmen = await this.prisma.modulFreigabe.findMany({ where: { nutzerId } });
    const ausnahme = new Map(ausnahmen.map((a) => [a.modulId, a.erlaubt]));
    return this.manifeste.filter((m) => ausnahme.get(m.id) ?? m.standardRollen.includes(rolle)).map((m) => m.id);
  }

  async darfBenutzen(nutzerId: string, rolle: Rolle, modulId: string): Promise<boolean> {
    const modul = this.finde(modulId);
    if (!modul) return false;
    const ausnahme = await this.prisma.modulFreigabe.findUnique({
      where: { nutzerId_modulId: { nutzerId, modulId } },
    });
    return ausnahme?.erlaubt ?? modul.standardRollen.includes(rolle);
  }
}
