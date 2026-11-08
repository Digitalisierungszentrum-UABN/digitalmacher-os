import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';
import { konfig } from '../konfiguration';
import { mailHtml, MailInhalt, mailText } from './vorlage';

/**
 * Mailversand per SMTP. Kein fester Anbieter: Zugangsdaten in den Umgebungsvariablen SMTP_*.
 * Module versenden Mails nur hierüber, nie mit eigener Konfiguration.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger('Mail');
  private transporter?: Transporter;

  private verbindung(): Transporter {
    const { smtp } = konfig();
    if (!smtp.host || !smtp.absender) {
      throw new ServiceUnavailableException(
        'Der Mailversand ist noch nicht eingerichtet (SMTP_HOST und SMTP_ABSENDER fehlen).',
      );
    }
    this.transporter ??= nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      // Port 465 spricht von Anfang an TLS, andere Ports wechseln per STARTTLS.
      secure: smtp.port === 465,
      requireTLS: smtp.port !== 465,
      auth: smtp.benutzer ? { user: smtp.benutzer, pass: smtp.passwort } : undefined,
    });
    return this.transporter;
  }

  /**
   * Schickt eine Mail im Erscheinungsbild der Plattform.
   * `absenderName` ist meist der Name aus dem Profil.
   */
  async senden(an: string, betreff: string, inhalt: MailInhalt, absenderName?: string) {
    const { smtp } = konfig();
    try {
      await this.verbindung().sendMail({
        from: absenderName ? { name: absenderName, address: smtp.absender } : smtp.absender,
        to: an,
        subject: betreff,
        text: mailText(inhalt),
        html: mailHtml(inhalt),
      });
    } catch (fehler) {
      this.logger.error(`Mail an ${an} konnte nicht gesendet werden`, fehler as Error);
      throw new ServiceUnavailableException('Die Mail konnte nicht gesendet werden. Bitte später erneut versuchen.');
    }
  }
}
