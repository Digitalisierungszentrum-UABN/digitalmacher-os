import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Rolle } from '@kern/vertrag';
import { PrismaService } from '../datenbank/prisma.service';
import { ModulRegistryService } from '../module/modul-registry.service';
import type { AngemeldeteAnfrage } from './anfrage';
import { MODUL_SCHLUESSEL, ROLLEN_SCHLUESSEL } from './dekoratoren';
import { SitzungService } from './sitzung.service';

/** Lässt nur angemeldete, aktive Personen durch und hängt sie an die Anfrage (`@Person()`). */
@Injectable()
export class AnmeldungGuard implements CanActivate {
  constructor(
    private readonly sitzung: SitzungService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(kontext: ExecutionContext): Promise<boolean> {
    const anfrage = kontext.switchToHttp().getRequest<AngemeldeteAnfrage>();
    const daten = await this.sitzung.lesen(anfrage);
    if (!daten) throw new UnauthorizedException('Bitte melde dich an.');
    const nutzer = await this.prisma.nutzer.findUnique({ where: { id: daten.nutzerId } });
    if (!nutzer || !nutzer.aktiv || nutzer.sitzungVersion !== daten.version) {
      throw new UnauthorizedException('Die Sitzung ist abgelaufen. Bitte melde dich erneut an.');
    }
    anfrage.person = { id: nutzer.id, email: nutzer.email, name: nutzer.name, rolle: nutzer.rolle };
    return true;
  }
}

/** Prüft `@Rollen(...)`. Immer nach AnmeldungGuard verwenden. */
@Injectable()
export class RollenGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(kontext: ExecutionContext): boolean {
    const rollen = this.reflector.getAllAndOverride<Rolle[] | undefined>(ROLLEN_SCHLUESSEL, [
      kontext.getHandler(),
      kontext.getClass(),
    ]);
    if (!rollen?.length) {
      throw new InternalServerErrorException('RollenGuard ohne @Rollen(...) verwendet.');
    }
    const { person } = kontext.switchToHttp().getRequest<AngemeldeteAnfrage>();
    if (!person || !rollen.includes(person.rolle)) {
      throw new ForbiddenException('Dafür fehlen dir die Rechte.');
    }
    return true;
  }
}

/**
 * Prüft `@Modul('<id>')`: Darf die Person dieses Modul benutzen?
 * Die Navigation blendet nur aus; geschützt wird hier. Immer nach AnmeldungGuard verwenden.
 */
@Injectable()
export class ModulGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly registry: ModulRegistryService,
  ) {}

  async canActivate(kontext: ExecutionContext): Promise<boolean> {
    const modulIds = this.reflector.getAllAndOverride<string[] | undefined>(MODUL_SCHLUESSEL, [
      kontext.getHandler(),
      kontext.getClass(),
    ]);
    if (!modulIds?.length) {
      throw new InternalServerErrorException("ModulGuard ohne @Modul('<id>') verwendet.");
    }
    const { person } = kontext.switchToHttp().getRequest<AngemeldeteAnfrage>();
    if (!person) throw new UnauthorizedException('Bitte melde dich an.');
    for (const id of modulIds) {
      if (await this.registry.darfBenutzen(person.id, person.rolle, id)) return true;
    }
    throw new ForbiddenException('Dieses Modul ist für dich nicht freigegeben.');
  }
}
