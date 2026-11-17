import { z } from 'zod';
import type { Profil } from '@kern/vertrag';

const text = (max = 500) => z.string().trim().max(max);
const liste = (max = 50) => z.array(text(300)).max(max);
const farbe = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Farbe als #rrggbb angeben');
const adresse = z.string().trim().max(500).url().or(z.literal(''));

export const profilSchema = z.object({
  plattform: z
    .object({
      name: text(60).optional(),
      zweck: text(300).optional(),
    })
    .default({}),
  identitaet: z.object({
    name: text(120).min(1, 'Name fehlt'),
    rechtsform: text(250).optional(),
    adresse: text(300).optional(),
    standorte: liste(30).optional(),
    region: text(120).optional(),
    gruendungsjahr: z.number().int().min(1000).max(3000).optional(),
  }),
  erscheinungsbild: z.object({
    primaerfarbe: farbe.optional(),
    aktionsfarbe: farbe.optional(),
    akzentfarbe: farbe.optional(),
    schrift: text(80).optional(),
    logoHell: z.boolean().optional(),
    logoDunkel: z.boolean().optional(),
  }),
  ansprache: z.object({
    form: z.enum(['du', 'Sie']),
    tonalitaet: text(200).optional(),
    beispieltexte: liste(10).optional(),
    verboteneBegriffe: liste(100).optional(),
  }),
  kernaussagen: z.object({
    leitsatz: text(300).optional(),
    aussagen: liste(20).optional(),
    nieSagen: liste(50).optional(),
  }),
  angebot: z.object({
    leistungen: liste(50).optional(),
    branche: text(120).optional(),
    zielgruppen: liste(20).optional(),
    unterscheidung: text(500).optional(),
  }),
  kanaele: z.object({
    website: adresse.optional(),
    social: z.array(z.object({ name: text(60), adresse })).max(20).optional(),
    newsletter: adresse.optional(),
  }),
  rechtliches: z.object({
    impressum: adresse.optional(),
    datenschutz: adresse.optional(),
    verantwortlich: text(200).optional(),
  }),
}) satisfies z.ZodType<Profil>;

export const STANDARD_PROFIL: Profil = {
  plattform: {},
  identitaet: { name: 'Unsere Plattform' },
  erscheinungsbild: {},
  ansprache: { form: 'du' },
  kernaussagen: {},
  angebot: {},
  kanaele: {},
  rechtliches: {},
};
