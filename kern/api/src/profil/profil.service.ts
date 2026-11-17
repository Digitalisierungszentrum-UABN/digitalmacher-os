import { BadRequestException, Injectable } from '@nestjs/common';
import type { Profil } from '@kern/vertrag';
import { EinstellungenService } from '../einstellungen/einstellungen.service';
import { profilSchema, STANDARD_PROFIL } from './profil.schema';

const SCHLUESSEL = 'kern.profil';

/**
 * Einstellungen der Plattform: Name, Ansprache, Farben, Logo, rechtliche Links (Admin → Plattform).
 * Module lesen sie nur hierüber (Backend) bzw. über useProfil() (Frontend). Schreiben nur der Admin.
 */
@Injectable()
export class ProfilService {
  constructor(private readonly einstellungen: EinstellungenService) {}

  async lesen(): Promise<Profil> {
    const gespeichert = await this.einstellungen.lesen<Partial<Profil>>(SCHLUESSEL, {});
    const zusammen = Object.fromEntries(
      Object.entries(STANDARD_PROFIL).map(([bereich, standard]) => [bereich, { ...standard, ...((gespeichert as Record<string, object>)[bereich] ?? {}) }]),
    );
    // Nur bekannte Felder. Ältere Installationen haben noch Felder, die heute in gestaltung/ stehen.
    const ergebnis = profilSchema.safeParse(zusammen);
    return ergebnis.success ? ergebnis.data : (zusammen as unknown as Profil);
  }

  /** Nur der Kern (Admin) schreibt. */
  async schreiben(eingabe: unknown, nutzerId: string): Promise<Profil> {
    const ergebnis = profilSchema.safeParse(eingabe);
    if (!ergebnis.success) {
      throw new BadRequestException(ergebnis.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`));
    }
    await this.einstellungen.schreiben(SCHLUESSEL, ergebnis.data, nutzerId);
    return this.lesen();
  }

  /** Setzt einzelne Felder, z. B. nach dem Hochladen eines Logos. */
  async aendern(aenderung: (profil: Profil) => void, nutzerId: string): Promise<Profil> {
    const profil = await this.lesen();
    aenderung(profil);
    return this.schreiben(profil, nutzerId);
  }
}
