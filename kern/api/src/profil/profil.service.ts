import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Profil } from '@kern/vertrag';
import { PrismaService } from '../datenbank/prisma.service';
import { EinstellungenService } from '../einstellungen/einstellungen.service';
import { ProtokollService } from '../protokoll/protokoll.service';
import { profilSchema, STANDARD_PROFIL } from './profil.schema';

const SCHLUESSEL = 'kern.profil';

/**
 * Das Unternehmensprofil. Module lesen es nur hierüber (Backend) bzw. über useProfil() (Frontend)
 * und speichern keine Kopien. Schreiben nur im Kern; Module dürfen Änderungen vorschlagen.
 */
@Injectable()
export class ProfilService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly einstellungen: EinstellungenService,
    private readonly protokoll: ProtokollService,
  ) {}

  async lesen(): Promise<Profil> {
    const gespeichert = await this.einstellungen.lesen<Partial<Profil>>(SCHLUESSEL, {});
    const profil = { ...STANDARD_PROFIL } as Record<string, object>;
    for (const [bereich, werte] of Object.entries(gespeichert)) {
      profil[bereich] = { ...(profil[bereich] ?? {}), ...(werte as object) };
    }
    return profil as unknown as Profil;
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

  /**
   * Ein Modul schlägt eine Änderung vor, z. B. eine neue Adresse.
   * Sie erscheint im Admin unter „Profil → Vorschläge“ und wird erst nach Bestätigung übernommen.
   */
  async vorschlagen(modulId: string, feld: string, wert: unknown, begruendung?: string) {
    if (!/^[a-z]+\.[a-zA-Z]+$/.test(feld)) throw new Error(`Ungültiges Feld im Profil: ${feld}`);
    return this.prisma.profilVorschlag.create({
      data: { modulId, feld, wert: wert as object, begruendung },
    });
  }

  offeneVorschlaege() {
    return this.prisma.profilVorschlag.findMany({ where: { status: 'offen' }, orderBy: { erstelltAm: 'asc' } });
  }

  async vorschlagUebernehmen(id: string, nutzerId: string): Promise<Profil> {
    const vorschlag = await this.prisma.profilVorschlag.findUnique({ where: { id } });
    if (!vorschlag || vorschlag.status !== 'offen') throw new NotFoundException('Vorschlag nicht gefunden');
    const [bereich, feld] = vorschlag.feld.split('.');
    const profil = await this.aendern((p) => {
      const ziel = (p as unknown as Record<string, Record<string, unknown>>)[bereich];
      if (!ziel) throw new BadRequestException(`Unbekannter Bereich im Profil: ${bereich}`);
      ziel[feld] = vorschlag.wert;
    }, nutzerId);
    await this.prisma.profilVorschlag.update({ where: { id }, data: { status: 'uebernommen' } });
    await this.protokoll.schreiben('profil.vorschlag.uebernommen', nutzerId, { feld: vorschlag.feld, modul: vorschlag.modulId });
    return profil;
  }

  async vorschlagVerwerfen(id: string, nutzerId: string) {
    await this.prisma.profilVorschlag.update({ where: { id }, data: { status: 'verworfen' } });
    await this.protokoll.schreiben('profil.vorschlag.verworfen', nutzerId, { id });
  }
}
