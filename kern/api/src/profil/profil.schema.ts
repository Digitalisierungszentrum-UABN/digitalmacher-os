import { z } from 'zod';
import type { Profil } from '@kern/vertrag';

const text = (max = 500) => z.string().trim().max(max);
const farbe = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Farbe als #rrggbb angeben');
const adresse = z.string().trim().max(500).url().or(z.literal(''));

/** Einstellungen der Plattform (Admin → Plattform). Alles Weitere steht im Repo unter gestaltung/. */
export const profilSchema = z.object({
  plattform: z
    .object({
      name: text(60).optional(),
      zweck: text(300).optional(),
    })
    .default({}),
  identitaet: z.object({
    name: text(120).min(1, 'Name fehlt'),
  }),
  erscheinungsbild: z
    .object({
      primaerfarbe: farbe.optional(),
      aktionsfarbe: farbe.optional(),
      akzentfarbe: farbe.optional(),
      logoHell: z.boolean().optional(),
      logoDunkel: z.boolean().optional(),
    })
    .default({}),
  ansprache: z.object({
    form: z.enum(['du', 'Sie']),
  }),
  rechtliches: z
    .object({
      impressum: adresse.optional(),
      datenschutz: adresse.optional(),
    })
    .default({}),
}) satisfies z.ZodType<Profil>;

export const STANDARD_PROFIL: Profil = {
  plattform: {},
  identitaet: { name: 'Unsere Plattform' },
  erscheinungsbild: {},
  ansprache: { form: 'du' },
  rechtliches: {},
};
