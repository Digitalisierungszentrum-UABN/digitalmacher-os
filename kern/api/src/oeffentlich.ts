// Was Module aus dem Kern verwenden dürfen: import { ... } from '@kern/api';
// Alles andere im Kern ist intern und kann sich ändern.

export { PrismaService } from './datenbank/prisma.service';
export { ProfilService } from './profil/profil.service';
export { MailService } from './mail/mail.service';
export type { MailInhalt } from './mail/vorlage';
export { EinstellungenService } from './einstellungen/einstellungen.service';
export { DateienService } from './dateien/dateien.service';
export { NutzendeService } from './nutzende/nutzende.service';
export { SchnittstellenService, type Aufrufer, type SchnittstellenHandler } from './schnittstellen/schnittstellen.service';
export { EreignisseService, type EreignisKontext, type EreignisHandler } from './schnittstellen/ereignisse.service';
export { ZeitplanService } from './schnittstellen/zeitplan.service';
export { AnmeldungGuard, ModulGuard, RollenGuard } from './anmeldung/guards';
export { Modul, Person, Rollen } from './anmeldung/dekoratoren';
export type { AngemeldetePerson } from './anmeldung/anfrage';
export { pruefen } from './werkzeuge/pruefen';
export { z } from 'zod';
