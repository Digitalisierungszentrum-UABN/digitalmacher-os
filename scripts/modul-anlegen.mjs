// Legt ein neues Modul aus module/_vorlage an:
//
//   npm run modul:anlegen -- <id> "<Name>"        z. B. npm run modul:anlegen -- fahrzeug-vermietung "Fahrzeugvermietung"
//
// Ersetzt die Platzhalter in allen Schreibweisen:
//   Name im Manifest, Reiter und Titel  → <Name>
//   modul_vorlage_                      → modul_fahrzeug_vermietung_   (Tabellen in der Datenbank)
//   vorlageEintrag                      → fahrzeugVermietungEintrag    (Zugriff in Prisma)
//   Vorlage…                            → FahrzeugVermietung…          (Klassen und Tabellen im Schema)
//   vorlage                             → fahrzeug-vermietung          (id, Adressen)

import { cpSync, existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const [id, name] = process.argv.slice(2);

if (!id || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id) || !name?.trim()) {
  console.error('Aufruf: npm run modul:anlegen -- <id> "<Name>"');
  console.error('Die id ist klein, ohne Umlaute, Wörter mit Bindestrich, z. B. fahrzeug-vermietung.');
  process.exit(1);
}
const ziel = join(wurzel, 'module', id);
if (existsSync(ziel)) {
  console.error(`module/${id} gibt es schon.`);
  process.exit(1);
}

const teile = id.split('-');
const pascal = teile.map((t) => t[0].toUpperCase() + t.slice(1)).join('');
const camel = pascal[0].toLowerCase() + pascal.slice(1);
const snake = teile.join('_');
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const jetzt = new Date();
const heute = `${jetzt.getDate()}. ${MONATE[jetzt.getMonth()]} ${jetzt.getFullYear()}`;
const nameTs = name.trim().replace(/'/g, "\\'");

cpSync(join(wurzel, 'module/_vorlage'), ziel, { recursive: true });
renameSync(join(ziel, 'api/vorlage.module.ts'), join(ziel, `api/${id}.module.ts`));

function dateien(ordner) {
  return readdirSync(ordner).flatMap((n) => {
    const p = join(ordner, n);
    return statSync(p).isDirectory() ? dateien(p) : [p];
  });
}

for (const datei of dateien(ziel)) {
  const neu = readFileSync(datei, 'utf8')
    .replace(/^\/\/ Gerüst für neue Module[\s\S]*?\n\n/m, '')
    .replace(/name: 'Vorlage'/g, `name: '${nameTs}'`)
    .replace(/adminReiter: 'Vorlage'/g, `adminReiter: '${nameTs}'`)
    .replace(/titel="Vorlage"/g, `titel="${name.trim().replace(/"/g, '&quot;')}"`)
    .replace(/modul_vorlage_/g, `modul_${snake}_`)
    .replace(/\bvorlage(?=[A-Z])/g, camel)
    .replace(/Vorlage(?=[A-Z]|\b)/g, pascal)
    .replace(/vorlage/g, id)
    .replace(/<Datum>/g, heute);
  writeFileSync(datei, neu);
}

console.log(`Modul angelegt: module/${id}`);
console.log('Als Nächstes: den bestätigten Plan in PLAN.md eintragen, Manifest (modul.ts) ausfüllen, nicht Benötigtes entfernen, dann npm run pruefen.');
console.log(`Hat das Modul Tabellen: npm run db:migration -- ${id}-anlegen`);
