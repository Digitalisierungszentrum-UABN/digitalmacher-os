import { BadRequestException } from '@nestjs/common';
import type { z } from 'zod';

/**
 * Prüft eine Eingabe gegen ein zod-Schema und antwortet bei Fehlern mit 400 und verständlichen Meldungen.
 *
 *   const daten = pruefen(aufgabeSchema, body);
 */
export function pruefen<T>(schema: z.ZodType<T>, eingabe: unknown): T {
  const ergebnis = schema.safeParse(eingabe);
  if (!ergebnis.success) {
    throw new BadRequestException(
      ergebnis.error.issues.map((i) => (i.path.length ? `${i.path.join('.')}: ${i.message}` : i.message)),
    );
  }
  return ergebnis.data;
}
