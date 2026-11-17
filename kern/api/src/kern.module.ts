import { DynamicModule, Global, Module } from '@nestjs/common';
import type { Modul } from '@kern/vertrag';
import { AnmeldungService } from './anmeldung/anmeldung.service';
import { AnmeldungGuard, ModulGuard, RollenGuard } from './anmeldung/guards';
import { SitzungService } from './anmeldung/sitzung.service';
import { DateienService } from './dateien/dateien.service';
import { PrismaService } from './datenbank/prisma.service';
import { EinstellungenService } from './einstellungen/einstellungen.service';
import { MailService } from './mail/mail.service';
import { MANIFESTE, ModulRegistryService } from './module/modul-registry.service';
import { NutzendeService } from './nutzende/nutzende.service';
import { ProfilService } from './profil/profil.service';
import { StartprofilService } from './profil/startprofil.service';
import { EreignisseService } from './schnittstellen/ereignisse.service';
import { SchnittstellenService } from './schnittstellen/schnittstellen.service';
import { ZeitplanService } from './schnittstellen/zeitplan.service';
import { ProtokollService } from './protokoll/protokoll.service';

const DIENSTE = [
  PrismaService,
  ProtokollService,
  EinstellungenService,
  MailService,
  DateienService,
  ProfilService,
  StartprofilService,
  SitzungService,
  ModulRegistryService,
  SchnittstellenService,
  EreignisseService,
  ZeitplanService,
  AnmeldungService,
  NutzendeService,
  AnmeldungGuard,
  RollenGuard,
  ModulGuard,
];

/**
 * Dienste des Kerns, global verfügbar. Module müssen nichts importieren:
 * PrismaService, ProfilService, MailService, EinstellungenService, DateienService und die Guards
 * stehen in jedem Modul zur Verfügung.
 */
@Global()
@Module({})
export class KernModule {
  /** Die Manifeste kommen von außen (app.module.ts), damit kein Import-Kreis entsteht. */
  static mit(manifeste: readonly Modul[]): DynamicModule {
    const manifesteProvider = { provide: MANIFESTE, useValue: manifeste };
    return {
      module: KernModule,
      providers: [manifesteProvider, ...DIENSTE],
      exports: [manifesteProvider, ...DIENSTE],
    };
  }
}
