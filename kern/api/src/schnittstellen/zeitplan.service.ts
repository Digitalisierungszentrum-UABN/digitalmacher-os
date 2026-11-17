import { Injectable, Logger, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { PrismaService } from '../datenbank/prisma.service';
import { EinstellungenService } from '../einstellungen/einstellungen.service';
import { PRUEFSTART } from '../konfiguration';
import { ModulRegistryService } from '../module/modul-registry.service';

/** Wann welche Aufgabe zuletzt lief (Datum in deutscher Zeit), Schlüssel „<modulId>.<name>“. */
const SCHLUESSEL = 'kern.zeitplan';

interface Eintrag {
  modulId: string;
  name: string;
  /** „HH:MM“ in deutscher Zeit */
  uhrzeit: string;
  aufgabe: () => Promise<void>;
}

/**
 * Zeitplan für Module: Arbeit, die ohne angemeldete Person läuft, z. B. jeden Morgen Fristen
 * prüfen und dafür Aufgaben anlegen (mit SchnittstellenService.aufrufenOhnePerson).
 *
 * Läuft einmal am Tag ab der genannten Uhrzeit. War die API zu der Zeit aus (z. B. beim
 * Ausrollen), holt sie den Lauf nach, sobald sie wieder da ist. Der letzte Lauf steht in der
 * Datenbank, damit nach einem Neustart nichts doppelt läuft. Gedacht für eine laufende API,
 * wie Coolify sie betreibt.
 */
@Injectable()
export class ZeitplanService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger('Zeitplan');
  private readonly eintraege: Eintrag[] = [];
  private takt?: NodeJS.Timeout;
  private laeuft = false;

  constructor(
    private readonly registry: ModulRegistryService,
    private readonly einstellungen: EinstellungenService,
    private readonly prisma: PrismaService,
  ) {}

  /** Im Modul, z. B. in onModuleInit(): zeitplan.taeglich('datenschutz', 'fristen-pruefen', '06:00', () => this.fristen()) */
  taeglich(modulId: string, name: string, uhrzeit: string, aufgabe: () => Promise<void>) {
    if (!this.registry.finde(modulId)) throw new Error(`Zeitplan: Modul „${modulId}“ gibt es nicht.`);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(uhrzeit)) throw new Error(`Zeitplan „${modulId}.${name}“: Uhrzeit als HH:MM, z. B. 06:00.`);
    if (this.eintraege.some((e) => e.modulId === modulId && e.name === name)) throw new Error(`Zeitplan „${modulId}.${name}“ gibt es schon.`);
    this.eintraege.push({ modulId, name, uhrzeit, aufgabe });
  }

  onApplicationBootstrap() {
    if (PRUEFSTART || this.eintraege.length === 0) return;
    this.takt = setInterval(() => void this.pruefen(), 60_000);
    setTimeout(() => void this.pruefen(), 30_000);
  }

  onModuleDestroy() {
    if (this.takt) clearInterval(this.takt);
  }

  private async pruefen() {
    if (this.laeuft) return;
    this.laeuft = true;
    try {
      const { datum, uhrzeit } = jetztInDeutschland();
      const zuletzt = await this.einstellungen.lesen<Record<string, string>>(SCHLUESSEL, {});
      for (const e of this.eintraege) {
        const schluessel = `${e.modulId}.${e.name}`;
        if (zuletzt[schluessel] === datum || uhrzeit < e.uhrzeit) continue;
        // Erst vermerken, dann laufen: Lieber einmal auslassen als doppelt Aufgaben anlegen.
        zuletzt[schluessel] = datum;
        // Direkt statt über EinstellungenService.schreiben: kein täglicher Eintrag im Sicherheitsprotokoll.
        await this.prisma.einstellung.upsert({ where: { schluessel: SCHLUESSEL }, create: { schluessel: SCHLUESSEL, wert: zuletzt }, update: { wert: zuletzt } });
        try {
          await e.aufgabe();
          this.logger.log(`${schluessel} gelaufen`);
        } catch (fehler) {
          this.logger.error(`${schluessel} ist fehlgeschlagen: ${fehler instanceof Error ? fehler.message : String(fehler)}`);
        }
      }
    } catch (fehler) {
      this.logger.error(`Zeitplan konnte nicht geprüft werden: ${fehler instanceof Error ? fehler.message : String(fehler)}`);
    } finally {
      this.laeuft = false;
    }
  }
}

function jetztInDeutschland() {
  const teile = Object.fromEntries(
    new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date())
      .map((t) => [t.type, t.value]),
  );
  return { datum: `${teile.year}-${teile.month}-${teile.day}`, uhrzeit: `${teile.hour}:${teile.minute}` };
}
