import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { plattformName } from '@kern/vertrag';
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { PrismaService } from '../datenbank/prisma.service';
import { EinstellungenService } from '../einstellungen/einstellungen.service';
import { konfig, PRUEFSTART } from '../konfiguration';
import { MailService } from '../mail/mail.service';
import { ProfilService } from '../profil/profil.service';
import { ProtokollService } from '../protokoll/protokoll.service';
import { IpBremse } from './bremse';

const GUELTIG_MINUTEN = 15;
const MAX_FEHLVERSUCHE = 5;
/** Je Mailadresse: höchstens 3 Anfragen in 15 Minuten und 10 am Tag. */
const JE_ADRESSE_KURZ = 3;
const JE_ADRESSE_TAG = 10;

export interface Zugang {
  /** domain: alle mit Adresse einer der Domains legen sich beim ersten Anmelden selbst an. einladung: nur, wen ein Admin einträgt. */
  modus: 'domain' | 'einladung';
  domains: string[];
}

export const STANDARD_ZUGANG: Zugang = { modus: 'einladung', domains: [] };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Injectable()
export class AnmeldungService implements OnApplicationBootstrap {
  private readonly logger = new Logger('Anmeldung');
  private readonly ipBremseAnfordern = new IpBremse(20, 15 * 60 * 1000);
  private readonly ipBremseEinloesen = new IpBremse(30, 15 * 60 * 1000);

  constructor(
    private readonly prisma: PrismaService,
    private readonly einstellungen: EinstellungenService,
    private readonly mail: MailService,
    private readonly profil: ProfilService,
    private readonly protokoll: ProtokollService,
  ) {}

  /** Die Adresse aus ERSTER_ADMIN_EMAIL ist beim Start immer Admin und aktiv (Weg zurück, wenn man sich ausgesperrt hat). */
  async onApplicationBootstrap() {
    if (PRUEFSTART) return;
    const email = konfig().ersterAdminEmail;
    const vorhanden = await this.prisma.nutzer.findUnique({ where: { email } });
    if (vorhanden && (vorhanden.rolle !== 'admin' || !vorhanden.aktiv)) {
      await this.prisma.nutzer.update({ where: { email }, data: { rolle: 'admin', aktiv: true } });
      await this.protokoll.schreiben('erster-admin.wiederhergestellt', null, { email });
      this.logger.warn(`${email} ist wieder Admin (ERSTER_ADMIN_EMAIL).`);
    }
  }

  zugang(): Promise<Zugang> {
    return this.einstellungen.lesen('kern.zugang', STANDARD_ZUGANG);
  }

  /** Schickt Code und Link, wenn die Adresse Zugang hat. Antwortet immer gleich, damit niemand Adressen ausprobieren kann. */
  async anfordern(emailRoh: unknown, ip: string): Promise<void> {
    const email = this.normalisieren(emailRoh);
    if (!this.ipBremseAnfordern.erlaubt(ip)) this.zuViele();

    const jetzt = Date.now();
    const [kurz, tag] = await Promise.all([
      this.prisma.anmeldeToken.count({ where: { email, erstelltAm: { gte: new Date(jetzt - 15 * 60 * 1000) } } }),
      this.prisma.anmeldeToken.count({ where: { email, erstelltAm: { gte: new Date(jetzt - 24 * 60 * 60 * 1000) } } }),
    ]);
    if (kurz >= JE_ADRESSE_KURZ || tag >= JE_ADRESSE_TAG) this.zuViele();

    if (!(await this.hatZugang(email))) {
      await this.protokoll.schreiben('anmeldung.ohne-zugang', null, { email, ip });
      return;
    }

    const token = randomBytes(32).toString('base64url');
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    await this.prisma.anmeldeToken.create({
      data: {
        email,
        tokenHash: pruefsumme(token),
        codeHash: this.codePruefsumme(email, code),
        ablauf: new Date(jetzt + GUELTIG_MINUTEN * 60 * 1000),
        ip,
      },
    });

    const profil = await this.profil.lesen();
    const sie = profil.ansprache.form === 'Sie';
    const link = `${konfig().plattformAdresse}/anmelden/link#t=${token}`;
    await this.mail.senden(
      email,
      sie ? `Ihr Anmeldecode: ${code}` : `Dein Anmeldecode: ${code}`,
      {
        kopf: plattformName(profil),
        farbe: profil.erscheinungsbild.aktionsfarbe ?? profil.erscheinungsbild.primaerfarbe,
        absaetze: [sie ? 'Mit diesem Code melden Sie sich an:' : 'Mit diesem Code meldest du dich an:'],
        code,
        knopf: { text: 'Jetzt anmelden', link },
        hinweise: [
          `Code und Link gelten ${GUELTIG_MINUTEN} Minuten und nur einmal.`,
          sie
            ? 'Sie haben keine Anmeldung angefordert? Dann können Sie diese Mail ignorieren.'
            : 'Du hast keine Anmeldung angefordert? Dann kannst du diese Mail ignorieren.',
        ],
      },
      plattformName(profil),
    );
  }

  /** Löst Code oder Link ein. Gibt die Person zurück, für die die Sitzung gesetzt wird. */
  /** Macht alle Sitzungstoken der Person ungültig (Abmelden). Nur, wenn die Version noch passt. */
  async sitzungenBeenden(nutzerId: string, version: number) {
    const ergebnis = await this.prisma.nutzer.updateMany({
      where: { id: nutzerId, sitzungVersion: version },
      data: { sitzungVersion: { increment: 1 } },
    });
    if (ergebnis.count) await this.protokoll.schreiben('anmeldung.abgemeldet', nutzerId);
  }

  async einloesen(eingabe: { email?: unknown; code?: unknown; token?: unknown }, ip: string) {
    if (!this.ipBremseEinloesen.erlaubt(ip)) this.zuViele();
    const jetzt = new Date();
    let eintrag;

    if (typeof eingabe.token === 'string' && eingabe.token.length > 20) {
      eintrag = await this.prisma.anmeldeToken.findUnique({ where: { tokenHash: pruefsumme(eingabe.token) } });
      if (!eintrag || eintrag.eingeloestAm || eintrag.ablauf < jetzt || eintrag.fehlversuche >= MAX_FEHLVERSUCHE) {
        throw new BadRequestException('Der Link ist abgelaufen oder wurde schon benutzt. Gib den Code aus der Mail ein oder fordere einen neuen an.');
      }
    } else {
      const email = this.normalisieren(eingabe.email);
      const code = typeof eingabe.code === 'string' ? eingabe.code.replace(/\s/g, '') : '';
      if (!/^\d{6}$/.test(code)) throw new BadRequestException('Der Code hat sechs Ziffern.');
      eintrag = await this.prisma.anmeldeToken.findFirst({
        where: { email, eingeloestAm: null, ablauf: { gt: jetzt }, fehlversuche: { lt: MAX_FEHLVERSUCHE } },
        orderBy: { erstelltAm: 'desc' },
      });
      if (!eintrag) throw new BadRequestException('Kein gültiger Code. Bitte fordere einen neuen an.');
      // Versuch atomar verbuchen, BEVOR der Code verglichen wird. Sonst kämen viele gleichzeitige
      // Anfragen alle durch die Prüfung „weniger als 5 Fehlversuche“ (Sicherheitsprüfung 17.11.2026).
      // Jeder Versuch zählt, auch der richtige; mehr als MAX_FEHLVERSUCHE Vergleiche gibt es nie.
      const verbucht = await this.prisma.anmeldeToken.updateMany({
        where: { id: eintrag.id, eingeloestAm: null, fehlversuche: { lt: MAX_FEHLVERSUCHE } },
        data: { fehlversuche: { increment: 1 } },
      });
      if (verbucht.count !== 1) throw new BadRequestException('Zu viele Versuche. Bitte fordere einen neuen Code an.');
      if (!gleich(eintrag.codeHash, this.codePruefsumme(email, code))) {
        const neu = await this.prisma.anmeldeToken.findUnique({ where: { id: eintrag.id }, select: { fehlversuche: true } });
        await this.protokoll.schreiben('anmeldung.code-falsch', null, { email, ip });
        const rest = MAX_FEHLVERSUCHE - (neu?.fehlversuche ?? MAX_FEHLVERSUCHE);
        throw new BadRequestException(
          rest > 0 ? `Der Code stimmt nicht. Noch ${rest} Versuche.` : 'Zu viele falsche Versuche. Bitte fordere einen neuen Code an.',
        );
      }
    }

    // Nur einmal einlösbar, auch wenn zwei Anfragen gleichzeitig kommen.
    const eingeloest = await this.prisma.anmeldeToken.updateMany({
      where: { id: eintrag.id, eingeloestAm: null },
      data: { eingeloestAm: jetzt },
    });
    if (eingeloest.count !== 1) throw new BadRequestException('Der Code wurde schon benutzt.');

    const person = await this.personFuer(eintrag.email);
    await this.protokoll.schreiben('anmeldung.erfolgreich', person.id, { ip });
    return person;
  }

  private async personFuer(email: string) {
    const istErsterAdmin = email === konfig().ersterAdminEmail;
    const vorhanden = await this.prisma.nutzer.findUnique({ where: { email } });
    if (vorhanden) {
      if (!vorhanden.aktiv) throw new ForbiddenException('Dein Zugang ist gesperrt. Wende dich an einen Admin.');
      return this.prisma.nutzer.update({ where: { id: vorhanden.id }, data: { letzteAnmeldung: new Date() } });
    }
    if (!istErsterAdmin && !(await this.perDomainErlaubt(email))) {
      throw new ForbiddenException('Für diese Adresse gibt es keinen Zugang.');
    }
    const neu = await this.prisma.nutzer.create({
      data: { email, rolle: istErsterAdmin ? 'admin' : 'team', letzteAnmeldung: new Date() },
    });
    await this.protokoll.schreiben('nutzer.angelegt', neu.id, { email, weg: istErsterAdmin ? 'erster-admin' : 'domain' });
    return neu;
  }

  private async hatZugang(email: string): Promise<boolean> {
    if (email === konfig().ersterAdminEmail) return true;
    const nutzer = await this.prisma.nutzer.findUnique({ where: { email } });
    if (nutzer) return nutzer.aktiv;
    return this.perDomainErlaubt(email);
  }

  private async perDomainErlaubt(email: string): Promise<boolean> {
    const zugang = await this.zugang();
    if (zugang.modus !== 'domain') return false;
    const domain = email.split('@')[1];
    return zugang.domains.map((d) => d.toLowerCase()).includes(domain);
  }

  private normalisieren(email: unknown): string {
    const wert = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!EMAIL.test(wert) || wert.length > 254) throw new BadRequestException('Bitte gib eine gültige Mailadresse ein.');
    return wert;
  }

  private codePruefsumme(email: string, code: string): string {
    return createHmac('sha256', konfig().sitzungGeheimnis).update(`${email}:${code}`).digest('hex');
  }

  private zuViele(): never {
    throw new HttpException('Zu viele Anfragen. Bitte warte ein paar Minuten.', HttpStatus.TOO_MANY_REQUESTS);
  }
}

function pruefsumme(wert: string): string {
  return createHash('sha256').update(wert).digest('hex');
}

function gleich(a: string, b: string): boolean {
  const pa = Buffer.from(a);
  const pb = Buffer.from(b);
  return pa.length === pb.length && timingSafeEqual(pa, pb);
}
