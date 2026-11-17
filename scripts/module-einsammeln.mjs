// Sammelt die Module unter module/ ein. Läuft vor jedem Build (npm run module).
//
// Erzeugt:
//   kern/api/src/generiert/module.ts      Manifeste, Backends der Module, Stand aus docs/plattform.md
//   kern/api/prisma/schema/module/*.prisma Tabellen der Module (Kopie von module/<id>/api/daten.prisma)
//
// Das Frontend findet die Module selbst (import.meta.glob in kern/web/src/module.ts).
// Erzeugte Dateien stehen in .gitignore und werden nie von Hand geändert.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abschnitt, tabelle } from './lib/markdown.mjs';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const modulOrdner = join(wurzel, 'module');
const zielTs = join(wurzel, 'kern/api/src/generiert/module.ts');
const zielSchema = join(wurzel, 'kern/api/prisma/schema/module');

export function moduleFinden() {
  if (!existsSync(modulOrdner)) return [];
  return readdirSync(modulOrdner, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('_') && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
}

function backendKlasse(id) {
  const datei = join(modulOrdner, id, 'api', `${id}.module.ts`);
  if (!existsSync(datei)) return null;
  // Die Klasse mit @Module(...) direkt davor ist das Backend des Moduls.
  const treffer = readFileSync(datei, 'utf8').match(/@Module\s*\([\s\S]*?\)\s*export\s+class\s+(\w+)/);
  if (!treffer) {
    throw new Error(`module/${id}/api/${id}.module.ts exportiert kein NestJS-Modul (@Module(...) export class ...).`);
  }
  return treffer[1];
}

// --- Stand aus docs/plattform.md (für den Bereich Sicherheit im Admin) ---

function plattformStand() {
  const datei = join(wurzel, 'docs/plattform.md');
  if (!existsSync(datei)) return { ausgefuellt: false };
  const text = readFileSync(datei, 'utf8');
  return {
    ausgefuellt: !text.includes('**Noch nicht ausgefüllt.**'),
    haftungsausschluss: tabelle(abschnitt(text, 'Haftungsausschluss')),
    dienste: tabelle(abschnitt(text, 'Dienste')),
    pflichtpunkte: tabelle(abschnitt(text, 'Pflichtpunkte')),
    sicherheitshinweise: tabelle(abschnitt(text, 'Sicherheitshinweise')),
    eingelesenAm: new Date().toISOString(),
  };
}

// --- Stand der Module: Sperre und Historie (für die Modulübersicht im Admin) ---

function modulStand(id) {
  const ordner = join(modulOrdner, id);
  let gesperrtAm = null;
  try {
    if (existsSync(join(ordner, 'sperre.json'))) gesperrtAm = JSON.parse(readFileSync(join(ordner, 'sperre.json'), 'utf8')).gesperrtAm ?? null;
  } catch {
    // beschädigte Sperre meldet npm run pruefen
  }
  const historie = existsSync(join(ordner, 'HISTORIE.md'))
    ? readFileSync(join(ordner, 'HISTORIE.md'), 'utf8')
        .split(/\r?\n/)
        .filter((z) => z.startsWith('- '))
        .map((z) => z.slice(2).trim())
        .slice(0, 20)
    : [];
  return { gesperrtAm, historie };
}

// --- Erzeugen ---

export function einsammeln({ leise = false } = {}) {
  const ids = moduleFinden();
  const importe = [];
  const manifeste = [];
  const backends = [];

  for (const [i, id] of ids.entries()) {
    if (!existsSync(join(modulOrdner, id, 'modul.ts'))) {
      throw new Error(`module/${id}/modul.ts fehlt. Jedes Modul braucht ein Manifest (docs/modulvertrag.md).`);
    }
    importe.push(`import manifest${i} from '../../../../module/${id}/modul';`);
    manifeste.push(`manifest${i}`);
    const klasse = backendKlasse(id);
    if (klasse) {
      importe.push(`import { ${klasse} } from '../../../../module/${id}/api/${id}.module';`);
      backends.push(klasse);
    }
  }

  const inhalt = `// Erzeugt von scripts/module-einsammeln.mjs. Nicht von Hand ändern.
import type { Modul } from '@kern/vertrag';
${importe.join('\n')}

export const MANIFESTE: readonly Modul[] = [${manifeste.join(', ')}];

export const MODUL_BACKENDS = [${backends.join(', ')}];

/** Sperre und Historie je Modul beim Build (Admin → Module). */
export const MODUL_STAND: Record<string, { gesperrtAm: string | null; historie: string[] }> = ${JSON.stringify(Object.fromEntries(ids.map((id) => [id, modulStand(id)])), null, 2)};

/** Stand aus docs/plattform.md beim Build. */
export const PLATTFORM_STAND = ${JSON.stringify(plattformStand(), null, 2)} as const;
`;
  mkdirSync(dirname(zielTs), { recursive: true });
  writeFileSync(zielTs, inhalt);

  rmSync(zielSchema, { recursive: true, force: true });
  mkdirSync(zielSchema, { recursive: true });
  for (const id of ids) {
    const quelle = join(modulOrdner, id, 'api', 'daten.prisma');
    if (existsSync(quelle)) copyFileSync(quelle, join(zielSchema, `${id}.prisma`));
  }

  if (!leise) {
    console.log(ids.length ? `Module eingesammelt: ${ids.join(', ')}` : 'Noch keine Module.');
  }
  return ids;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    einsammeln();
  } catch (fehler) {
    console.error(`Fehler: ${fehler.message}`);
    process.exit(1);
  }
}
