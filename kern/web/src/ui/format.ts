// Einheitliche Anzeige von Datum und Uhrzeit: 08.11.2026, 9.30 Uhr

function alsDatum(wert: string | Date | null | undefined): Date | null {
  if (!wert) return null;
  const d = typeof wert === 'string' ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(wert) ? `${wert}T00:00:00` : wert) : wert;
  return Number.isNaN(d.getTime()) ? null : d;
}

/** 08.11.2026 */
export function datumText(wert: string | Date | null | undefined): string {
  const d = alsDatum(wert);
  if (!d) return '–';
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

/** 9.30 Uhr */
export function zeitText(wert: string | Date | null | undefined): string {
  const d = alsDatum(wert);
  if (!d) return '–';
  return `${d.getHours()}.${String(d.getMinutes()).padStart(2, '0')} Uhr`;
}

/** 08.11.2026, 9.30 Uhr */
export function datumZeitText(wert: string | Date | null | undefined): string {
  const d = alsDatum(wert);
  return d ? `${datumText(d)}, ${zeitText(d)}` : '–';
}
