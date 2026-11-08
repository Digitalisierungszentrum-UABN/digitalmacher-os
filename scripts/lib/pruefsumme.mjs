// Prüfsumme über alle Dateien eines Moduls (ohne sperre.json). Zeilenenden werden vereinheitlicht,
// damit Windows und Mac dieselbe Summe sehen.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

function dateien(ordner) {
  return readdirSync(ordner)
    .flatMap((name) => {
      const pfad = join(ordner, name);
      return statSync(pfad).isDirectory() ? dateien(pfad) : [pfad];
    })
    .sort();
}

export function modulPruefsumme(modulOrdner) {
  const hash = createHash('sha256');
  for (const datei of dateien(modulOrdner)) {
    const name = relative(modulOrdner, datei).split(sep).join('/');
    if (name === 'sperre.json') continue;
    const inhalt = readFileSync(datei);
    const text = /\.(png|jpe?g|webp|ico|woff2?|pdf)$/i.test(name) ? inhalt : Buffer.from(inhalt.toString('utf8').replace(/\r\n/g, '\n'));
    hash.update(name).update('\0').update(text).update('\0');
  }
  return hash.digest('hex');
}
