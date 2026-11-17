import { Inject, Injectable } from '@nestjs/common';
import type { Modul, Rolle } from '@kern/vertrag';
import { PrismaService } from '../datenbank/prisma.service';
import { EinstellungenService } from '../einstellungen/einstellungen.service';

/** Token für die Manifeste aller Module. Gesetzt in app.module.ts aus der erzeugten Liste. */
export const MANIFESTE = 'kern:manifeste';

/** Vom Admin angepasste Rollen je Modul (Admin → Freigaben → Nach Rolle). Fehlt ein Modul, gilt sein Manifest. */
export const ROLLEN_SCHLUESSEL = 'kern.rollenFreigaben';

/**
 * Kennt alle Module (aus den Manifesten, eingesammelt von scripts/module-einsammeln.mjs)
 * und entscheidet, wer welches Modul benutzen darf.
 * Rolle = Voreinstellung (standardRollen aus dem Manifest, im Admin anpassbar),
 * Person = Ausnahme (Tabelle modul_freigabe).
 *
 * Wichtig: Kein Dienst des Kerns importiert src/generiert/module.ts. Sonst entsteht ein Kreis
 * (Modul → @kern/api → Kern → Modulliste → Modul).
 */
@Injectable()
export class ModulRegistryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly einstellungen: EinstellungenService,
    @Inject(MANIFESTE) private readonly manifeste: readonly Modul[],
  ) {}

  /** Rollen je Modul: Anpassung aus dem Admin, sonst standardRollen aus dem Manifest. */
  async rollenJeModul(): Promise<Record<string, Rolle[]>> {
    const angepasst = await this.einstellungen.lesen<Record<string, Rolle[]>>(ROLLEN_SCHLUESSEL, {});
    return Object.fromEntries(this.manifeste.map((m) => [m.id, angepasst[m.id] ?? m.standardRollen]));
  }

  /** Setzt die Rollen eines Moduls; null stellt die Voreinstellung aus dem Manifest wieder her. */
  async rollenSetzen(modulId: string, rollen: Rolle[] | null, nutzerId: string) {
    const angepasst = { ...(await this.einstellungen.lesen<Record<string, Rolle[]>>(ROLLEN_SCHLUESSEL, {})) };
    if (rollen === null) delete angepasst[modulId];
    else angepasst[modulId] = rollen;
    await this.einstellungen.schreiben(ROLLEN_SCHLUESSEL, angepasst, nutzerId);
  }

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
    const rollen = await this.rollenJeModul();
    return this.manifeste.filter((m) => ausnahme.get(m.id) ?? rollen[m.id].includes(rolle)).map((m) => m.id);
  }

  async darfBenutzen(nutzerId: string, rolle: Rolle, modulId: string): Promise<boolean> {
    const modul = this.finde(modulId);
    if (!modul) return false;
    const ausnahme = await this.prisma.modulFreigabe.findUnique({
      where: { nutzerId_modulId: { nutzerId, modulId } },
    });
    if (ausnahme) return ausnahme.erlaubt;
    return (await this.rollenJeModul())[modulId].includes(rolle);
  }
}
