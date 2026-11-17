import { ForbiddenException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { AngemeldetePerson } from '../anmeldung/anfrage';
import { ModulRegistryService } from '../module/modul-registry.service';

/** Wer aufruft: id und Name des nutzenden Moduls, z. B. um die Herkunft zu vermerken. */
export interface Aufrufer {
  id: string;
  name: string;
}

/**
 * Handler einer Schnittstelle. `person` ist die angemeldete Person, oder null bei einem Aufruf
 * ohne Person (nur bei Schnittstellen mit `ohnePerson: true` im Manifest).
 */
export type SchnittstellenHandler<E = unknown, A = unknown> = (eingabe: E, person: AngemeldetePerson | null, aufrufer: Aufrufer) => Promise<A>;

/**
 * Schnittstellen zwischen Modulen (docs/modulvertrag.md, „Schnittstellen zwischen Modulen“).
 *
 * Ein Modul bietet eine benannte Funktion an, z. B. „aufgabe.anlegen“ oder „fahrzeug.liste“, und
 * beschreibt sie im Manifest unter `bietetAn`. Ein anderes Modul trägt den Namen unter `nutzt` ein
 * und ruft sie hierüber auf. Fehlt das anbietende Modul, ist die Schnittstelle nicht verfügbar;
 * das nutzende Modul blendet den Teil dann aus, statt zu brechen. Kein Modul importiert Code eines
 * anderen.
 *
 * Rechte: Ein Aufruf läuft mit der angemeldeten Person. Sie muss das anbietende Modul benutzen
 * dürfen. Ohne Person (Zeitplan, Ereignis) geht es nur, wenn die Schnittstelle `ohnePerson: true`
 * hat; dann entscheidet das anbietende Modul. Eingaben prüft immer das anbietende Modul.
 */
@Injectable()
export class SchnittstellenService {
  private readonly angebote = new Map<string, { modulId: string; handler: SchnittstellenHandler }>();

  constructor(private readonly registry: ModulRegistryService) {}

  /** Im anbietenden Modul, z. B. in onModuleInit(). Der Name muss im Manifest unter bietetAn stehen. */
  anbieten<E, A>(modulId: string, name: string, handler: SchnittstellenHandler<E, A>) {
    const modul = this.registry.finde(modulId);
    if (modul?.bietetAn?.includes(name)) {
      throw new Error(`Modul „${modulId}“: „${name}“ steht im Manifest nur als Name. Unter bietetAn mit Beschreibung eintragen (docs/modulvertrag.md).`);
    }
    if (!modul?.bietetAn?.some((s) => typeof s === 'object' && s.name === name)) {
      throw new Error(`Modul „${modulId}“ bietet „${name}“ an, hat es aber nicht im Manifest unter bietetAn.`);
    }
    const vorhanden = this.angebote.get(name);
    if (vorhanden && vorhanden.modulId !== modulId) {
      throw new Error(`Schnittstelle „${name}“ bieten zwei Module an: ${vorhanden.modulId} und ${modulId}.`);
    }
    this.angebote.set(name, { modulId, handler: handler as SchnittstellenHandler });
  }

  /** Ist die Schnittstelle installiert, und darf die Person das anbietende Modul benutzen? */
  async verfuegbar(name: string, person: AngemeldetePerson): Promise<boolean> {
    const angebot = this.angebote.get(name);
    return Boolean(angebot && (await this.registry.darfBenutzen(person.id, person.rolle, angebot.modulId)));
  }

  /** Ist die Schnittstelle installiert? Für Aufrufe ohne Person, z. B. im Zeitplan. */
  installiert(name: string): boolean {
    return this.angebote.has(name);
  }

  /** Namen aller Schnittstellen, die die Person nutzen kann (für die Sitzung im Frontend). */
  async fuer(person: AngemeldetePerson, freigegebene: string[]): Promise<string[]> {
    return [...this.angebote].filter(([, a]) => freigegebene.includes(a.modulId)).map(([name]) => name);
  }

  /** Im nutzenden Modul, mit der angemeldeten Person. Der Name muss im eigenen Manifest unter nutzt stehen. */
  async aufrufen<A = unknown>(vonModulId: string, name: string, eingabe: unknown, person: AngemeldetePerson): Promise<A> {
    const { von, angebot } = this.vorbereiten(vonModulId, name);
    if (!(await this.registry.darfBenutzen(person.id, person.rolle, angebot.modulId))) {
      throw new ForbiddenException(`Für „${name}“ fehlt der Zugang zum Modul „${this.registry.finde(angebot.modulId)?.name ?? angebot.modulId}“.`);
    }
    return (await angebot.handler(eingabe, person, { id: von.id, name: von.name })) as A;
  }

  /**
   * Im nutzenden Modul, ohne angemeldete Person: aus einem Zeitplan oder einem Ereignis.
   * Geht nur bei Schnittstellen mit `ohnePerson: true` im Manifest des anbietenden Moduls.
   */
  async aufrufenOhnePerson<A = unknown>(vonModulId: string, name: string, eingabe: unknown): Promise<A> {
    const { von, angebot } = this.vorbereiten(vonModulId, name);
    const beschreibung = this.registry.finde(angebot.modulId)?.bietetAn?.find((s) => typeof s === 'object' && s.name === name);
    if (typeof beschreibung !== 'object' || !beschreibung.ohnePerson) {
      throw new ForbiddenException(`„${name}“ lässt sich nur mit angemeldeter Person aufrufen (im Manifest fehlt ohnePerson: true).`);
    }
    return (await angebot.handler(eingabe, null, { id: von.id, name: von.name })) as A;
  }

  private vorbereiten(vonModulId: string, name: string) {
    const von = this.registry.finde(vonModulId);
    if (!von?.nutzt?.includes(name)) {
      throw new Error(`Modul „${vonModulId}“ ruft „${name}“ auf, hat es aber nicht im Manifest unter nutzt.`);
    }
    const angebot = this.angebote.get(name);
    if (!angebot) throw new ServiceUnavailableException(`„${name}“ steht nicht zur Verfügung. Das Modul dafür ist nicht installiert.`);
    return { von, angebot };
  }
}
