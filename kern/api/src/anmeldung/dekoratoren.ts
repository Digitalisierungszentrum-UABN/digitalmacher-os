import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Rolle } from '@kern/vertrag';
import type { AngemeldeteAnfrage, AngemeldetePerson } from './anfrage';

export const ROLLEN_SCHLUESSEL = 'kern:rollen';
export const MODUL_SCHLUESSEL = 'kern:modul';

/** Nur diese Rollen dürfen den Endpunkt aufrufen. Zusammen mit RollenGuard. */
export const Rollen = (...rollen: Rolle[]) => SetMetadata(ROLLEN_SCHLUESSEL, rollen);

/**
 * Der Endpunkt gehört zu diesem Modul (bzw. zu einem dieser Module).
 * Pflicht für jeden Controller eines Moduls, zusammen mit ModulGuard.
 */
export const Modul = (...modulIds: string[]) => SetMetadata(MODUL_SCHLUESSEL, modulIds);

/** Die angemeldete Person im Controller: `@Person() person: AngemeldetePerson` */
export const Person = createParamDecorator(
  (_: unknown, kontext: ExecutionContext): AngemeldetePerson =>
    kontext.switchToHttp().getRequest<AngemeldeteAnfrage>().person,
);
