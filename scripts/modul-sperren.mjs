// Sperrt ein fertiges Modul gegen Änderungen „nebenbei“:
//
//   npm run modul:sperren -- <id>
//
// Legt module/<id>/sperre.json mit einer Prüfsumme über alle Dateien an. npm run pruefen schlägt
// danach fehl, sobald sich eine Datei im Modul ändert. Entsperren nur bewusst über /modul-entsperren.

import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { modulPruefsumme } from './lib/pruefsumme.mjs';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const id = process.argv[2];

if (!id || id.startsWith('_') || !existsSync(join(wurzel, 'module', id, 'modul.ts'))) {
  console.error('Bitte die id eines vorhandenen Moduls angeben: npm run modul:sperren -- <id>');
  process.exit(1);
}

const ordner = join(wurzel, 'module', id);
const heute = new Date();
const datum = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, '0')}-${String(heute.getDate()).padStart(2, '0')}`;
writeFileSync(join(ordner, 'sperre.json'), `${JSON.stringify({ gesperrtAm: datum, pruefsumme: modulPruefsumme(ordner) }, null, 2)}\n`);

console.log(`Modul „${id}“ ist gesperrt. Änderungen nur noch über /modul-entsperren.`);
console.log('Jede weitere Änderung im Modul, auch an HISTORIE.md, bricht die Sperre. HISTORIE.md also vor dem Sperren ergänzen.');
console.log('Nicht vergessen: docs/plattform.md, Spalte „Gesperrt seit“.');
