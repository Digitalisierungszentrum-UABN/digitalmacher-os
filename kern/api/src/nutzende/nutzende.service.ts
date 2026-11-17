import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { plattformName, type Rolle } from '@kern/vertrag';
import { PrismaService } from '../datenbank/prisma.service';
import { konfig } from '../konfiguration';
import { MailService } from '../mail/mail.service';
import { ProfilService } from '../profil/profil.service';
import { ProtokollService } from '../protokoll/protokoll.service';

const AUSWAHL = {
  id: true,
  email: true,
  name: true,
  rolle: true,
  aktiv: true,
  erstelltAm: true,
  letzteAnmeldung: true,
} as const;

@Injectable()
export class NutzendeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly protokoll: ProtokollService,
    private readonly mail: MailService,
    private readonly profil: ProfilService,
  ) {}

  team() {
    return this.prisma.nutzer.findMany({
      where: { aktiv: true },
      select: { id: true, name: true, email: true, rolle: true },
      orderBy: [{ name: 'asc' }, { email: 'asc' }],
    });
  }

  alle() {
    return this.prisma.nutzer.findMany({ select: AUSWAHL, orderBy: { email: 'asc' } });
  }

  async einladen(daten: { email: string; name?: string; rolle: Rolle }, vonId: string) {
    if (await this.prisma.nutzer.findUnique({ where: { email: daten.email } })) {
      throw new ConflictException('Diese Adresse hat schon einen Zugang.');
    }
    const neu = await this.prisma.nutzer.create({
      data: { email: daten.email, name: daten.name || null, rolle: daten.rolle },
      select: AUSWAHL,
    });
    await this.protokoll.schreiben('nutzer.eingeladen', vonId, { email: daten.email, rolle: daten.rolle });

    const profil = await this.profil.lesen();
    const sie = profil.ansprache.form === 'Sie';
    // Der Zugang besteht auch, wenn die Mail nicht rausgeht; die Oberfläche weist darauf hin.
    const mailVersendet = await this.mail.senden(
      daten.email,
      `Zugang zu ${plattformName(profil)}`,
      {
        kopf: plattformName(profil),
        farbe: profil.erscheinungsbild.aktionsfarbe ?? profil.erscheinungsbild.primaerfarbe,
        absaetze: [
          sie
            ? `Sie haben jetzt einen Zugang zu ${plattformName(profil)}. Zum Anmelden geben Sie dort Ihre Mailadresse ein und erhalten einen Code.`
            : `Du hast jetzt einen Zugang zu ${plattformName(profil)}. Zum Anmelden gibst du dort deine Mailadresse ein und bekommst einen Code.`,
          ...(profil.plattform.zweck ? [profil.plattform.zweck] : []),
        ],
        knopf: { text: `Zu ${plattformName(profil)}`, link: `${konfig().plattformAdresse}/anmelden` },
      },
      plattformName(profil),
    ).then(
      () => true,
      () => false,
    );
    return { ...neu, mailVersendet };
  }

  async aendern(id: string, daten: { name?: string | null; rolle?: Rolle; aktiv?: boolean }, vonId: string) {
    const nutzer = await this.prisma.nutzer.findUnique({ where: { id } });
    if (!nutzer) throw new NotFoundException('Person nicht gefunden');

    const verliertAdmin =
      nutzer.rolle === 'admin' && nutzer.aktiv && ((daten.rolle && daten.rolle !== 'admin') || daten.aktiv === false);
    if (verliertAdmin) {
      const admins = await this.prisma.nutzer.count({ where: { rolle: 'admin', aktiv: true } });
      if (admins <= 1) throw new BadRequestException('Es muss mindestens ein aktiver Admin bleiben.');
    }
    if (daten.aktiv === false && nutzer.email === konfig().ersterAdminEmail) {
      throw new BadRequestException('Diese Adresse steht in ERSTER_ADMIN_EMAIL und kann nicht gesperrt werden.');
    }

    const neu = await this.prisma.nutzer.update({
      where: { id },
      data: {
        name: daten.name === undefined ? undefined : daten.name || null,
        rolle: daten.rolle,
        aktiv: daten.aktiv,
        // Gesperrt oder Rolle geändert: bestehende Sitzungen beenden.
        sitzungVersion: daten.aktiv === false || daten.rolle ? { increment: 1 } : undefined,
      },
      select: AUSWAHL,
    });
    await this.protokoll.schreiben('nutzer.geaendert', vonId, { id, ...daten });
    return neu;
  }

  async ueberallAbmelden(id: string, vonId: string) {
    await this.prisma.nutzer.update({ where: { id }, data: { sitzungVersion: { increment: 1 } } });
    await this.protokoll.schreiben('nutzer.abgemeldet', vonId, { id });
    return { ok: true };
  }
}
