// Nach dem Build der API: In den übersetzten Modulen wird `require("@kern/api")` durch einen
// relativen Pfad auf den Kern ersetzt. So lädt Node den Kern genau einmal, unabhängig davon,
// wie npm die Verknüpfung in node_modules angelegt hat (unter Windows sonst doppelt geladen,
// wenn sich die Schreibweise des Laufwerksbuchstabens unterscheidet).

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(wurzel, 'kern/api/dist');
const oeffentlich = join(dist, 'kern/api/src/oeffentlich.js');
const moduleDist = join(dist, 'module');

function dateien(ordner) {
  return readdirSync(ordner).flatMap((name) => {
    const pfad = join(ordner, name);
    return statSync(pfad).isDirectory() ? dateien(pfad) : pfad.endsWith('.js') ? [pfad] : [];
  });
}

if (!existsSync(oeffentlich)) {
  console.error('Fehler: kern/api/dist fehlt. Erst „tsc -p tsconfig.build.json“ ausführen.');
  process.exit(1);
}

let ersetzt = 0;
if (existsSync(moduleDist)) {
  for (const datei of dateien(moduleDist)) {
    const inhalt = readFileSync(datei, 'utf8');
    let ziel = relative(dirname(datei), oeffentlich).split(sep).join('/');
    if (!ziel.startsWith('.')) ziel = `./${ziel}`;
    const neu = inhalt.replace(/require\((["'])@kern\/api\1\)/g, () => `require("${ziel}")`);
    if (neu !== inhalt) {
      writeFileSync(datei, neu);
      ersetzt += 1;
    }
  }
}
console.log(`Verweise auf den Kern gesetzt (${ersetzt} Dateien).`);
