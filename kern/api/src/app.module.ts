import { Module } from '@nestjs/common';
import { AnmeldungController } from './anmeldung/anmeldung.controller';
import { EinstellungenController } from './einstellungen/einstellungen.controller';
import { MANIFESTE, MODUL_BACKENDS, MODUL_STAND, PLATTFORM_STAND } from './generiert/module';
import { GesundheitController } from './gesundheit/gesundheit.controller';
import { KernModule } from './kern.module';
import { MODUL_STAND_TOKEN, ModuleController } from './module/module.controller';
import { NutzendeController } from './nutzende/nutzende.controller';
import { ProfilController } from './profil/profil.controller';
import { PLATTFORM_STAND_TOKEN, SicherheitController } from './sicherheit/sicherheit.controller';

// Einzige Stelle, die die erzeugte Modulliste importiert (siehe modul-registry.service.ts).
@Module({
  imports: [KernModule.mit(MANIFESTE), ...MODUL_BACKENDS],
  controllers: [
    GesundheitController,
    AnmeldungController,
    ProfilController,
    NutzendeController,
    EinstellungenController,
    ModuleController,
    SicherheitController,
  ],
  providers: [
    { provide: PLATTFORM_STAND_TOKEN, useValue: PLATTFORM_STAND },
    { provide: MODUL_STAND_TOKEN, useValue: MODUL_STAND },
  ],
})
export class AppModule {}
