import { Injectable, Logger } from '@nestjs/common';
import type { AngemeldetePerson } from '../anmeldung/anfrage';
import { ModulRegistryService } from '../module/modul-registry.service';
import type { Aufrufer } from './schnittstellen.service';

/** Was ein Modul beim Hören zusätzlich zu den Daten bekommt. */
export interface EreignisKontext {
  /** Das meldende Modul */
  von: Aufrufer;
  /** Wer das Ereignis ausgelöst hat, null bei Zeitplan oder Ereignis ohne Person */
  person: AngemeldetePerson | null;
}

export type EreignisHandler<D = unknown> = (daten: D, kontext: EreignisKontext) => Promise<void>;

/**
 * Ereignisse zwischen Modulen (docs/modulvertrag.md, „Ereignisse“).
 *
 * Ein Modul meldet, dass etwas passiert ist, z. B. „aufgabe.erledigt“, und beschreibt das Ereignis
 * im Manifest unter `meldet`. Andere Module tragen den Namen unter `hoert` ein und reagieren
 * darauf, z. B. das Modul Datenschutz, wenn eine Aufgabe erledigt ist, die es angelegt hat.
 *
 * Zustellung: nach dem Melden, im Hintergrund. Das meldende Modul wartet nicht und merkt keine
 * Fehler der Hörenden. Fehler landen im Log. Ereignisse werden nicht gespeichert: Startet die API
 * genau in diesem Moment neu, geht ein Ereignis verloren. Wer das nicht verkraftet, gleicht
 * zusätzlich im Zeitplan ab (z. B. nachts alle offenen Bezüge prüfen).
 */
@Injectable()
export class EreignisseService {
  private readonly logger = new Logger('Ereignisse');
  private readonly hoerende = new Map<string, { modulId: string; handler: EreignisHandler }[]>();

  constructor(private readonly registry: ModulRegistryService) {}

  /** Im hörenden Modul, z. B. in onModuleInit(). Der Name muss im Manifest unter hoert stehen. */
  hoeren<D>(modulId: string, name: string, handler: EreignisHandler<D>) {
    if (!this.registry.finde(modulId)?.hoert?.includes(name)) {
      throw new Error(`Modul „${modulId}“ hört auf „${name}“, hat es aber nicht im Manifest unter hoert.`);
    }
    const liste = this.hoerende.get(name) ?? [];
    liste.push({ modulId, handler: handler as EreignisHandler });
    this.hoerende.set(name, liste);
  }

  /** Im meldenden Modul, nachdem die Änderung gespeichert ist. Der Name muss im Manifest unter meldet stehen. */
  melden(modulId: string, name: string, daten: unknown, person: AngemeldetePerson | null) {
    const modul = this.registry.finde(modulId);
    if (!modul?.meldet?.some((e) => typeof e === 'object' && e.name === name)) {
      throw new Error(`Modul „${modulId}“ meldet „${name}“, hat es aber nicht im Manifest unter meldet.`);
    }
    const kontext: EreignisKontext = { von: { id: modul.id, name: modul.name }, person };
    for (const { modulId: hoerer, handler } of this.hoerende.get(name) ?? []) {
      setImmediate(() => {
        handler(daten, kontext).catch((fehler: unknown) => {
          this.logger.error(`Modul „${hoerer}“ konnte „${name}“ nicht verarbeiten: ${fehler instanceof Error ? fehler.message : String(fehler)}`);
        });
      });
    }
  }
}
