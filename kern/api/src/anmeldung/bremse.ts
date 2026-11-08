// Einfache Bremse je IP-Adresse im Speicher. Zusätzlich zur Bremse je Mailadresse
// (die in der Datenbank gezählt wird). Nach einem Neustart beginnt die Zählung neu.

interface Eintrag {
  anzahl: number;
  ab: number;
}

export class IpBremse {
  private readonly eintraege = new Map<string, Eintrag>();

  constructor(
    private readonly hoechstens: number,
    private readonly zeitraumMs: number,
  ) {}

  /** true, wenn die Anfrage erlaubt ist. Zählt sie dabei mit. */
  erlaubt(ip: string): boolean {
    const jetzt = Date.now();
    const eintrag = this.eintraege.get(ip);
    if (!eintrag || jetzt - eintrag.ab > this.zeitraumMs) {
      this.eintraege.set(ip, { anzahl: 1, ab: jetzt });
      this.aufraeumen(jetzt);
      return true;
    }
    eintrag.anzahl += 1;
    return eintrag.anzahl <= this.hoechstens;
  }

  private aufraeumen(jetzt: number) {
    if (this.eintraege.size < 10_000) return;
    for (const [ip, eintrag] of this.eintraege) {
      if (jetzt - eintrag.ab > this.zeitraumMs) this.eintraege.delete(ip);
    }
  }
}

/**
 * Adresse der Besucherin bzw. des Besuchers. Die API ist nur intern erreichbar; davor sitzt
 * der Web-Dienst, der die Adresse im Kopf x-besucher-ip weiterreicht und dabei überschreibt.
 */
export function besucherIp(kopfzeilen: Record<string, string | string[] | undefined>, fallback?: string): string {
  const wert = kopfzeilen['x-besucher-ip'];
  const ip = Array.isArray(wert) ? wert[0] : wert;
  return (ip || fallback || 'unbekannt').slice(0, 64);
}
