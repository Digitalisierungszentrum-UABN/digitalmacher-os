import { ForbiddenException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { AngemeldetePerson } from '../anmeldung/anfrage';
import { ModulRegistryService } from '../module/modul-registry.service';

/** Wer aufruft: id und Name des nutzenden Moduls, z. B. um die Herkunft zu vermerken. */
export interface Aufrufer {
  id: string;
  name: string;
}

type Handler = (eingabe: unknown, person: AngemeldetePerson, aufrufer: Aufrufer) => Promise<unknown>;

/**
 * Schnittstellen zwischen Modulen (docs/modulvertrag.md, „Schnittstellen zwischen Modulen“).
 *
 * Ein Modul bietet eine benannte Funktion an, z. B. „aufgabe.anlegen“, und trägt sie im Manifest
 * unter `bietetAn` ein. Ein anderes Modul trägt sie unter `nutzt` ein und ruft sie hierüber auf.
 * Fehlt das anbietende Modul, ist die Schnittstelle nicht verfügbar; das nutzende Modul blendet
 * den Teil dann aus, statt zu brechen. Kein Modul importiert Code eines anderen.
 *
 * Rechte: Der Aufruf läuft mit der angemeldeten Person. Sie muss das anbietende Modul benutzen
 * dürfen. Das anbietende Modul prüft Eingaben selbst (z. B. mit pruefen()).
 */
@Injectable()
export class SchnittstellenService {
  private readonly angebote = new Map<string, { modulId: string; handler: Handler }>();

  constructor(private readonly registry: ModulRegistryService) {}

  /** Im anbietenden Modul, z. B. in onModuleInit(). Der Name muss im Manifest unter bietetAn stehen. */
  anbieten<E, A>(modulId: string, name: string, handler: (eingabe: E, person: AngemeldetePerson, aufrufer: Aufrufer) => Promise<A>) {
    const modul = this.registry.finde(modulId);
    if (!modul?.bietetAn?.includes(name)) {
      throw new Error(`Modul „${modulId}“ bietet „${name}“ an, hat es aber nicht im Manifest unter bietetAn.`);
    }
    const vorhanden = this.angebote.get(name);
    if (vorhanden && vorhanden.modulId !== modulId) {
      throw new Error(`Schnittstelle „${name}“ bieten zwei Module an: ${vorhanden.modulId} und ${modulId}.`);
    }
    this.angebote.set(name, { modulId, handler: handler as Handler });
  }

  /** Ist die Schnittstelle installiert, und darf die Person das anbietende Modul benutzen? */
  async verfuegbar(name: string, person: AngemeldetePerson): Promise<boolean> {
    const angebot = this.angebote.get(name);
    return Boolean(angebot && (await this.registry.darfBenutzen(person.id, person.rolle, angebot.modulId)));
  }

  /** Namen aller Schnittstellen, die die Person nutzen kann (für die Sitzung im Frontend). */
  async fuer(person: AngemeldetePerson, freigegebene: string[]): Promise<string[]> {
    return [...this.angebote].filter(([, a]) => freigegebene.includes(a.modulId)).map(([name]) => name);
  }

  /** Im nutzenden Modul. Der Name muss im eigenen Manifest unter nutzt stehen. */
  async aufrufen<A = unknown>(vonModulId: string, name: string, eingabe: unknown, person: AngemeldetePerson): Promise<A> {
    const von = this.registry.finde(vonModulId);
    if (!von?.nutzt?.includes(name)) {
      throw new Error(`Modul „${vonModulId}“ ruft „${name}“ auf, hat es aber nicht im Manifest unter nutzt.`);
    }
    const angebot = this.angebote.get(name);
    if (!angebot) throw new ServiceUnavailableException(`„${name}“ steht nicht zur Verfügung. Das Modul dafür ist nicht installiert.`);
    if (!(await this.registry.darfBenutzen(person.id, person.rolle, angebot.modulId))) {
      throw new ForbiddenException(`Für „${name}“ fehlt der Zugang zum Modul „${this.registry.finde(angebot.modulId)?.name ?? angebot.modulId}“.`);
    }
    return (await angebot.handler(eingabe, person, { id: von.id, name: von.name })) as A;
  }
}
