// npm run pruefen: alle Prüfungen der Plattform. Läuft auf dem Arbeitsrechner und in GitHub Actions.
// Eine Regel, die niemand prüft, wird beim dritten Modul gebrochen.
//
//  1. Module einsammeln
//  2. Manifeste, Modulvertrag, Plan (PLAN.md), Tabellen der Module
//  3. UI-Regeln in den Modulen (docs/ui-regeln.md)
//  4. Gesperrte Module unverändert
//  5. Datenmodell: jede Änderung hat eine Migration
//  6. API: Typen und Build
//  7. Oberfläche: Typen und Build
//  8. API startet ohne Datenbank (findet Fehler beim Zusammenstecken, die der Build nicht findet)

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { modulPruefsumme } from './lib/pruefsumme.mjs';
import { aehnlicheDaten, inkompatibel, manifestPruefen, markdown, standErmitteln, tabellenLesen } from './lib/schnittstellen.mjs';
import { einsammeln } from './module-einsammeln.mjs';

// Echter Pfad (unter Windows mit korrekter Schreibweise), damit Node den Kern nicht doppelt lädt.
const wurzel = realpathSync.native(join(dirname(fileURLToPath(import.meta.url)), '..'));
const modulOrdner = join(wurzel, 'module');
const fehler = [];
const warnungen = [];
const rel = (p) => relative(wurzel, p).split(sep).join('/');

const ROLLEN = ['team', 'leitung', 'admin'];
const NACHVOLLZIEHBARKEIT = ['alle', 'einstellungen', 'keine'];

function schritt(text) {
  console.log(`\n▸ ${text}`);
}

function ausfuehren(beschreibung, befehl, argumente, optionen = {}) {
  const ergebnis = spawnSync(process.execPath, [befehl, ...argumente], {
    cwd: optionen.cwd ?? wurzel,
    env: { ...process.env, ...optionen.env },
    encoding: 'utf8',
  });
  const ausgabe = `${ergebnis.stdout ?? ''}${ergebnis.stderr ?? ''}`.trim();
  if (ergebnis.status !== 0) {
    fehler.push(`${beschreibung} ist fehlgeschlagen:\n${ausgabe.split('\n').slice(-40).map((z) => `      ${z}`).join('\n')}`);
    return false;
  }
  return true;
}

function dateien(ordner, filter = () => true) {
  if (!existsSync(ordner)) return [];
  return readdirSync(ordner).flatMap((name) => {
    const pfad = join(ordner, name);
    return statSync(pfad).isDirectory() ? dateien(pfad, filter) : filter(pfad) ? [pfad] : [];
  });
}

/** Kommentare entfernen, damit Beispiele in Kommentaren keine Treffer erzeugen. */
function ohneKommentare(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}

function zeileVon(text, index) {
  return text.slice(0, index).split('\n').length;
}

function pascal(id) {
  return id
    .split('-')
    .map((t) => t[0].toUpperCase() + t.slice(1))
    .join('');
}

const PLAN_GELESEN = ['docs/plattform.md', 'docs/modulvertrag.md', 'docs/ui-regeln.md', 'docs/schnittstellen.md', 'gestaltung/unternehmen.md', 'gestaltung/styleguide.md'];
const PLAN_ABSCHNITTE = ['## Gelesen', '## Worum es geht', '## Stufen', '### Minimum', '### Sinnvoll', '### Später', '## Recherche', '## Nicht enthalten', '## Akzeptanzkriterien', '## Freigabe'];

/** Ist der Plan eines Moduls ausgefüllt und freigegeben? Prüft die Form, nicht den Inhalt. */
function planPruefen(text) {
  const meldungen = [];
  const zeilen = text.replace(/\r\n/g, '\n').split('\n');
  const abschnitt = (titel) => {
    const start = zeilen.findIndex((z) => z.trim() === titel);
    if (start < 0) return null;
    const ebene = titel.match(/^#+/)[0].length;
    const ende = zeilen.findIndex((z, i) => i > start && /^#+ /.test(z) && z.match(/^#+/)[0].length <= ebene);
    return zeilen.slice(start + 1, ende < 0 ? undefined : ende).join('\n').trim();
  };
  for (const titel of PLAN_ABSCHNITTE) {
    const inhalt = abschnitt(titel);
    if (inhalt === null) meldungen.push(`Abschnitt „${titel.replace(/^#+ /, '')}“ fehlt.`);
    else if (!inhalt) meldungen.push(`Abschnitt „${titel.replace(/^#+ /, '')}“ ist leer.`);
  }
  if (meldungen.length) return meldungen;

  const platzhalter = [...text.matchAll(/<[^<>\n]{2,}>/g)].map((t) => t[0]);
  if (platzhalter.length) meldungen.push(`noch nicht ausgefüllt, z. B. ${platzhalter.slice(0, 2).join(' und ')}. Den bestätigten Plan eintragen, dann bauen.`);

  const gelesen = abschnitt('## Gelesen');
  for (const datei of PLAN_GELESEN) {
    if (!new RegExp(String.raw`^- \[[xX]\] ` + datei.replace(/[.]/g, String.raw`\.`) + String.raw`\s*$`, 'm').test(gelesen)) {
      meldungen.push(`${datei} ist unter „Gelesen“ nicht abgehakt. Erst ganz lesen, dann planen.`);
    }
  }
  if (!/^Gebaut wird jetzt:\s*\S/m.test(abschnitt('## Stufen'))) meldungen.push('Unter „Stufen“ fehlt die Zeile „Gebaut wird jetzt: …“.');
  if (!/^Angeboten:\s*(ja|nein)\b/m.test(abschnitt('## Recherche'))) meldungen.push('Unter „Recherche“ fehlt „Angeboten: ja“ oder „Angeboten: nein“ mit einem Satz dazu.');
  const kriterien = (abschnitt('## Akzeptanzkriterien').match(/^- AK-\d+:\s*\S/gm) ?? []).length;
  if (kriterien < 3) meldungen.push(`${kriterien} Akzeptanzkriterien, mindestens drei („- AK-01: Angenommen … Wenn … Dann …“).`);
  if (!/^Freigegeben am:\s*\d{1,2}\. \S+ \d{4} von \S/m.test(abschnitt('## Freigabe'))) {
    meldungen.push('Freigabe fehlt („Freigegeben am: 8. November 2026 von <Name>“). Erst nach der Bestätigung der Person bauen.');
  }
  return meldungen;
}

const iconNamen =[...readFileSync(join(wurzel, 'kern/web/src/ui/icons.tsx'), 'utf8').matchAll(/^ {2}(\w+): '/gm)].map((t) => t[1]);
const alleModule = existsSync(modulOrdner)
  ? readdirSync(modulOrdner, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => e.name)
  : [];

console.log('Prüfung von Digitalmacher-OS');

// ---------------------------------------------------------------- 1
schritt('Module einsammeln');
let ids = [];
try {
  ids = einsammeln({ leise: true });
  console.log(ids.length ? `  ${ids.length} Module: ${ids.join(', ')}` : '  Noch keine Module.');
} catch (e) {
  fehler.push(e.message);
}

// ---------------------------------------------------------------- 6 (früh, weil die Manifeste aus dem Build gelesen werden)
schritt('API: Datenmodell, Typen und Build');
const api = join(wurzel, 'kern/api');
const apiGebaut =
  ausfuehren('prisma generate', join(wurzel, 'node_modules/prisma/build/index.js'), ['generate'], { cwd: api }) &&
  ausfuehren('Typprüfung und Build der API', join(wurzel, 'node_modules/typescript/bin/tsc'), ['-p', 'tsconfig.build.json'], { cwd: api }) &&
  ausfuehren('Verweise auf den Kern', join(wurzel, 'scripts/api-verweise.mjs'), []);

// ---------------------------------------------------------------- 2
schritt('Manifeste und Modulvertrag');
const require = createRequire(import.meta.url);
const schnittstellen = []; // { id, m, ordner } für die Prüfung der Verbindungen über alle Module
const tabellen = []; // { modul, name, beschreibung, felder } aus api/daten.prisma, für Übersicht und Doppelte
for (const id of alleModule) {
  const ordner = join(modulOrdner, id);
  const vorlage = id.startsWith('_');
  const ort = `module/${id}`;

  if (!vorlage && !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) {
    fehler.push(`${ort}: Die id muss klein geschrieben sein, ohne Umlaute, Wörter mit Bindestrich (z. B. fahrzeug-vermietung).`);
  }
  for (const pflicht of ['modul.ts', 'HISTORIE.md', 'web/index.tsx']) {
    if (!existsSync(join(ordner, pflicht))) fehler.push(`${ort}/${pflicht} fehlt (docs/modulvertrag.md).`);
  }
  const historie = existsSync(join(ordner, 'HISTORIE.md')) ? readFileSync(join(ordner, 'HISTORIE.md'), 'utf8') : '';
  if (historie && !/^- /m.test(historie)) fehler.push(`${ort}/HISTORIE.md hat noch keinen Eintrag („- <Datum>: …“).`);

  // Plan (docs/modulvertrag.md): Neue Module bringen PLAN.md aus der Vorlage mit. Gibt es ihn, muss er
  // ausgefüllt und freigegeben sein. Module aus der Zeit vor dem Plan haben keinen und bleiben ausgenommen.
  const planDatei = join(ordner, 'PLAN.md');
  if (vorlage && !existsSync(planDatei)) fehler.push(`${ort}/PLAN.md fehlt. Neue Module bekommen ihren Plan aus der Vorlage.`);
  if (!vorlage && existsSync(planDatei)) for (const meldung of planPruefen(readFileSync(planDatei, 'utf8'))) fehler.push(`${ort}/PLAN.md: ${meldung}`);

  // Manifest aus dem Build lesen (nur echte Module; die Vorlage wird nicht gebaut)
  if (!vorlage && apiGebaut) {
    const gebaut = join(wurzel, 'kern/api/dist/module', id, 'modul.js');
    let m;
    try {
      m = require(gebaut).default;
    } catch (e) {
      fehler.push(`${ort}/modul.ts lässt sich nicht laden: ${e.message}`);
    }
    if (m) {
      const fehlt = (feld) => fehler.push(`${ort}/modul.ts: ${feld}`);
      if (m.id !== id) fehlt(`id ist „${m.id}“, muss gleich dem Ordnernamen „${id}“ sein.`);
      if (typeof m.name !== 'string' || !m.name.trim()) fehlt('name fehlt.');
      if (typeof m.beschreibung !== 'string' || m.beschreibung.trim().length < 10) fehlt('beschreibung fehlt oder ist zu kurz (ein ganzer Satz).');
      if (!iconNamen.includes(m.icon)) fehlt(`icon „${m.icon}“ gibt es nicht. Erlaubt: ${iconNamen.join(', ')}.`);
      if (!Array.isArray(m.standardRollen) || !m.standardRollen.length || m.standardRollen.some((r) => !ROLLEN.includes(r))) {
        fehlt(`standardRollen muss eine Liste aus ${ROLLEN.join(', ')} sein.`);
      }
      if (!Array.isArray(m.liest)) fehlt('liest fehlt (leere Liste, wenn nichts).');
      if (m.stelltBereit?.length) {
        warnungen.push(`${ort}: stelltBereit ist veraltet. Gemeinsame Objekte zum Lesen über bietetAn anbieten, z. B. { name: '${m.stelltBereit[0]}.liste', … } (docs/modulvertrag.md).`);
      }
      if (!NACHVOLLZIEHBARKEIT.includes(m.nachvollziehbarkeit)) fehlt(`nachvollziehbarkeit muss ${NACHVOLLZIEHBARKEIT.join(', ')} sein.`);
      const einstellungen = existsSync(join(ordner, 'web/Einstellungen.tsx'));
      if (m.adminReiter && !einstellungen) fehlt('adminReiter ist gesetzt, aber web/Einstellungen.tsx fehlt.');
      if (!m.adminReiter && einstellungen) fehlt('web/Einstellungen.tsx gibt es, aber adminReiter ist nicht gesetzt.');
      // Verbindungen zwischen Modulen (docs/modulvertrag.md)
      for (const meldung of manifestPruefen(m)) fehlt(meldung);
      schnittstellen.push({ id, m, ordner });
    }
  }

  // Backend: jeder Controller geschützt, nur eigene Geheimnisse, kein Griff in den Kern
  const modulId = vorlage ? 'vorlage' : id;
  for (const datei of dateien(join(ordner, 'api'), (p) => p.endsWith('.ts'))) {
    const text = ohneKommentare(readFileSync(datei, 'utf8'));
    if (/@Controller\s*\(/.test(text)) {
      if (!new RegExp(`@Modul\\(\\s*['"]${modulId}['"]`).test(text)) fehler.push(`${rel(datei)}: Controller ohne @Modul('${modulId}'). Jeder Endpunkt eines Moduls braucht die Modul-Prüfung.`);
      if (!/ModulGuard/.test(text) || !/AnmeldungGuard/.test(text)) fehler.push(`${rel(datei)}: Controller ohne @UseGuards(AnmeldungGuard, ModulGuard).`);
      const pfad = text.match(/@Controller\s*\(\s*['"]([^'"]*)['"]/);
      if (pfad && !pfad[1].startsWith(`module/${modulId}`)) warnungen.push(`${rel(datei)}: Endpunkte sollten unter 'module/${modulId}' liegen, nicht unter '${pfad[1]}'.`);
    }
    for (const t of text.matchAll(/process\.env\.(\w+)|process\.env\[['"](\w+)['"]\]/g)) {
      const name = t[1] ?? t[2];
      const praefix = `MODUL_${modulId.toUpperCase().replace(/-/g, '_')}_`;
      if (!name.startsWith(praefix)) fehler.push(`${rel(datei)}:${zeileVon(text, t.index)}: Umgebungsvariable ${name}. Module nutzen nur eigene Variablen mit ${praefix}…`);
    }
    if (/from\s+['"](\.\.\/)+kern\//.test(text)) fehler.push(`${rel(datei)}: Import aus dem Inneren des Kerns. Nur über '@kern/api'.`);
  }

  // Tabellen
  const schema = join(ordner, 'api/daten.prisma');
  if (existsSync(schema)) {
    const text = readFileSync(schema, 'utf8');
    const praefix = pascal(modulId);
    const tabelle = `modul_${modulId.replace(/-/g, '_')}_`;
    if (!vorlage) tabellen.push(...tabellenLesen(id, text));
    for (const t of text.matchAll(/^model\s+(\w+)\s*\{([\s\S]*?)^\}/gm)) {
      if (!t[1].startsWith(praefix)) fehler.push(`${rel(schema)}: Tabelle ${t[1]} muss mit ${praefix} beginnen (z. B. ${praefix}Eintrag).`);
      const map = t[2].match(/@@map\(\s*"([^"]+)"\s*\)/);
      if (!map || !map[1].startsWith(tabelle)) fehler.push(`${rel(schema)}: Tabelle ${t[1]} braucht @@map("${tabelle}<name>").`);
    }
    if (/^\s*(generator|datasource)\s/m.test(text)) fehler.push(`${rel(schema)}: generator und datasource gehören nur in den Kern.`);
  }
}

// Verbindungen über alle Module: Was im Manifest steht, steht auch im Code. Keine Schnittstelle doppelt.
// Genutzte ohne Anbieter sind erlaubt (das Modul blendet den Teil aus), werden aber genannt.
// Danach: Vergleich mit dem letzten Stand (docs/schnittstellen.json), Übersicht docs/schnittstellen.md.
{
  const code = (ordner) => dateien(join(ordner, 'api'), (p) => p.endsWith('.ts')).map((d) => ohneKommentare(readFileSync(d, 'utf8'))).join('\n');
  const aufruf = (methode, id, name) => new RegExp(String.raw`\.${methode}(?:<[^>]*>)?\(\s*['"]` + id + String.raw`['"]\s*,\s*['"]` + name.replace('.', String.raw`\.`) + `['"]`);
  const anbieter = new Map();
  const melder = new Map();
  for (const { id, m, ordner } of schnittstellen) {
    const text = code(ordner);
    for (const s of (m.bietetAn ?? []).filter((x) => typeof x === 'object')) {
      if (anbieter.has(s.name)) fehler.push(`Schnittstelle „${s.name}“ bieten zwei Module an: ${anbieter.get(s.name)} und ${id}.`);
      anbieter.set(s.name, id);
      if (!aufruf('anbieten', id, s.name).test(text)) fehler.push(`module/${id}: bietetAn nennt „${s.name}“, aber im Backend fehlt schnittstellen.anbieten('${id}', '${s.name}', …).`);
    }
    for (const e of (m.meldet ?? []).filter((x) => typeof x === 'object')) {
      if (melder.has(e.name)) fehler.push(`Ereignis „${e.name}“ melden zwei Module: ${melder.get(e.name)} und ${id}.`);
      melder.set(e.name, id);
      if (!aufruf('melden', id, e.name).test(text)) warnungen.push(`module/${id}: meldet nennt „${e.name}“, aber im Backend steht kein ereignisse.melden('${id}', '${e.name}', …).`);
    }
    for (const name of m.hoert ?? []) {
      if (!aufruf('hoeren', id, name).test(text)) fehler.push(`module/${id}: hoert nennt „${name}“, aber im Backend fehlt ereignisse.hoeren('${id}', '${name}', …).`);
    }
  }
  for (const { id, m } of schnittstellen) {
    for (const name of m.nutzt ?? []) if (!anbieter.has(name)) warnungen.push(`module/${id}: nutzt „${name}“, das bietet gerade kein Modul an. Der Teil bleibt ausgeblendet.`);
    for (const name of m.hoert ?? []) if (!melder.has(name)) warnungen.push(`module/${id}: hoert auf „${name}“, das meldet gerade kein Modul.`);
  }

  // Nichts stillschweigend inkompatibel ändern. Absichtlich (alle Nutzer sind angepasst): --schnittstellen-aendern
  const standDatei = join(wurzel, 'docs/schnittstellen.json');
  const uebersichtDatei = join(wurzel, 'docs/schnittstellen.md');
  if (apiGebaut && schnittstellen.length === alleModule.filter((id) => !id.startsWith('_')).length) {
    const neu = standErmitteln(schnittstellen.map((x) => x.m));
    const alt = existsSync(standDatei) ? JSON.parse(readFileSync(standDatei, 'utf8')) : null;
    const bewusst = process.argv.includes('--schnittstellen-aendern');
    let blockiert = false;
    for (const f of alt ? inkompatibel(alt, neu) : []) {
      // Wer sie heute nutzt oder darauf hört (aktueller Stand, nicht der alte)
      f.nutzer = schnittstellen.filter((x) => x.m.nutzt?.includes(f.name) || x.m.hoert?.includes(f.name)).map((x) => x.id);
      const nutzer = f.nutzer.length ? ` Genutzt von: ${f.nutzer.join(', ')}.` : '';
      if (f.nutzer.length && !bewusst) {
        blockiert = true;
        fehler.push(
          `Verbindung inkompatibel geändert: ${f.text}${nutzer} Besser: nur erweitern oder eine neue Schnittstelle anbieten (z. B. ${f.name}-2) und die alte weiterlaufen lassen. ` +
            'Sind alle Nutzer bereits angepasst: npm run pruefen -- --schnittstellen-aendern',
        );
      } else {
        warnungen.push(`Verbindung geändert: ${f.text}${nutzer}${f.nutzer.length ? ' (bewusst bestätigt)' : ' Nutzt gerade niemand.'}`);
      }
    }
    const json = `${JSON.stringify(neu, null, 2)}\n`;
    const md = markdown(neu, tabellen);
    const veraltet = !alt || readFileSync(standDatei, 'utf8') !== json || !existsSync(uebersichtDatei) || readFileSync(uebersichtDatei, 'utf8') !== md;
    if (veraltet && process.env.CI && fehler.length === 0) {
      fehler.push('docs/schnittstellen.json oder docs/schnittstellen.md passt nicht zu den Manifesten. Auf dem Arbeitsrechner npm run pruefen ausführen und beide Dateien committen.');
    } else if (veraltet && !blockiert && fehler.length === 0) {
      writeFileSync(standDatei, json);
      writeFileSync(uebersichtDatei, md);
      console.log('  docs/schnittstellen.json und docs/schnittstellen.md aktualisiert (mit committen).');
    }
  }
}

// Pflegen zwei Module dasselbe (z. B. beide Kontakte mit E-Mail)? Nur ein Hinweis; ob verbunden
// wird, entscheidet die Person mit Claude (/plattform-check, Abschnitt Verbindungen).
// Bewusst getrennt gelassene Paare stehen in docs/verbindungen-geprueft.json.
{
  const geprueftDatei = join(wurzel, 'docs/verbindungen-geprueft.json');
  let geprueft = [];
  try {
    geprueft = existsSync(geprueftDatei) ? JSON.parse(readFileSync(geprueftDatei, 'utf8')) : [];
  } catch {
    fehler.push('docs/verbindungen-geprueft.json ist kein gültiges JSON.');
  }
  for (const f of aehnlicheDaten(tabellen, geprueft)) {
    warnungen.push(`Pflegen ${f.a.modul} und ${f.b.modul} dasselbe? ${f.a.name} und ${f.b.name}: ${f.grund}. Verbinden statt doppelt pflegen? Mit /plattform-check besprechen.`);
  }
}

// ---------------------------------------------------------------- 3
schritt('UI-Regeln in den Modulen');
const UI_REGELN = [
  [/<(button|input|select|textarea|table|form)\b/g, (t) => `rohes <${t[1]}>. Bausteine aus @kern/ui verwenden (Knopf, Textfeld, Tabelle, Formular …).`],
  [/#[0-9a-fA-F]{3,8}\b(?![\w-])/g, (t) => `eigener Farbwert ${t[0]}. Farben kommen aus Admin → Plattform.`],
  [/\b(rgba?|hsla?)\s*\(/g, (t) => `eigener Farbwert ${t[1]}(…). Farben kommen aus Admin → Plattform.`],
  [/\bstyle\s*=\s*[{"']/g, () => 'eigenes Layout per style=. Stapel, Reihe, Raster und Karte verwenden.'],
  [/import\s+['"][^'"]+\.css['"]/g, () => 'eigene CSS-Datei. Module bringen keine eigenen Stile mit.'],
  [/process\.env/g, () => 'process.env im Frontend. Geheimnisse gehören ins Backend.'],
  [/fetch\s*\(\s*[`'"]https?:/g, () => 'Aufruf fremder Adressen aus dem Browser. Daten nur über die API des Moduls.'],
  [/from\s+['"](@prisma\/|node:|@kern\/api)/g, (t) => `Import von ${t[1]} im Frontend. Das gehört ins Backend.`],
  [/from\s+['"](\.\.\/)+kern\//g, () => 'Import aus dem Inneren des Kerns. Nur über @kern/ui.'],
];
for (const id of alleModule) {
  const web = join(modulOrdner, id, 'web');
  for (const css of dateien(join(modulOrdner, id), (p) => p.endsWith('.css'))) fehler.push(`${rel(css)}: Module bringen keine eigenen CSS-Dateien mit.`);
  for (const datei of dateien(web, (p) => /\.(tsx?|jsx?)$/.test(p))) {
    const text = ohneKommentare(readFileSync(datei, 'utf8'));
    for (const [muster, meldung] of UI_REGELN) {
      for (const t of text.matchAll(muster)) fehler.push(`${rel(datei)}:${zeileVon(text, t.index)}: ${meldung(t)}`);
    }
    for (const t of text.matchAll(/<Tabelle\b[\s\S]*?\/>/g)) {
      if (!/\bleer\s*=/.test(t[0])) fehler.push(`${rel(datei)}:${zeileVon(text, t.index)}: Tabelle ohne leer=… (Leerzustand mit Erklärung ist Pflicht).`);
    }
    for (const t of text.matchAll(/\bonZeileKlick\b/g)) {
      fehler.push(
        `${rel(datei)}:${zeileVon(text, t.index)}: Einträge klappen in der Liste auf (Tabelle mit detail=…), sie springen nicht auf eine andere Seite. ` +
          'onZeileKlick gibt es nicht mehr (docs/ui-regeln.md, „Aufbau eines Moduls“).',
      );
    }
    for (const t of text.matchAll(/\bwindow\.open\s*\(/g)) {
      fehler.push(`${rel(datei)}:${zeileVon(text, t.index)}: window.open. Nichts in der Plattform öffnet ein neues Fenster.`);
    }
    if (/art\s*=\s*\{?\s*['"]gefahr['"]/.test(text) && !/useBestaetigung/.test(text)) {
      fehler.push(`${rel(datei)}: Knopf mit art="gefahr" ohne useBestaetigung(). Löschen immer mit Bestätigung.`);
    }
    // Aufbau eines Moduls (docs/ui-regeln.md): Einstellungen nur im Admin-Reiter, Bereiche als Reiter
    if (!/[\\/]web[\\/]Einstellungen\.tsx$/.test(datei)) {
      const einstellungen = [
        ...text.matchAll(/\b(path|titel|zu)\s*[=:]\s*\{?\s*['"`][^'"`]*\beinstellungen\b[^'"`]*['"`]/gi),
        ...text.matchAll(/>\s*Einstellungen\s*</g),
      ];
      for (const t of einstellungen) {
        fehler.push(
          `${rel(datei)}:${zeileVon(text, t.index)}: Einstellungen im Modul. Einstellungen gehören nur in den Admin-Reiter des Moduls ` +
            '(adminReiter im Manifest, web/Einstellungen.tsx), nicht in eine eigene Seite, Route oder einen Reiter im Modul.',
        );
      }
      const abschnitte = (text.match(/<Ueberschrift\b/g) ?? []).length + (text.match(/<Karte\s+titel=/g) ?? []).length;
      if (abschnitte >= 3 && !/<Reiter\b/.test(text)) {
        warnungen.push(
          `${rel(datei)}: ${abschnitte} Abschnitte untereinander, aber keine Reiter. Arbeitsbereiche gehören in Reiter (docs/ui-regeln.md, „Aufbau eines Moduls“).`,
        );
      }
    }
  }
}

// ---------------------------------------------------------------- 4
schritt('Gesperrte Module');
for (const id of alleModule) {
  const sperre = join(modulOrdner, id, 'sperre.json');
  if (!existsSync(sperre)) continue;
  try {
    const { pruefsumme, gesperrtAm } = JSON.parse(readFileSync(sperre, 'utf8'));
    if (pruefsumme !== modulPruefsumme(join(modulOrdner, id))) {
      fehler.push(
        `module/${id} ist seit ${gesperrtAm} gesperrt, aber Dateien darin haben sich geändert. War das gewollt: /modul-entsperren. Wenn nicht: git checkout -- module/${id}`,
      );
    } else {
      console.log(`  ${id}: gesperrt seit ${gesperrtAm}, unverändert`);
    }
  } catch {
    fehler.push(`module/${id}/sperre.json ist beschädigt. Neu sperren mit npm run modul:sperren -- ${id}`);
  }
}

// ---------------------------------------------------------------- 5
schritt('Datenmodell und Migrationen');
const stand = join(api, 'prisma/stand.prisma');
if (!existsSync(stand)) {
  fehler.push('kern/api/prisma/stand.prisma fehlt. Ohne ihn lassen sich keine Migrationen anlegen.');
} else {
  const diff = spawnSync(
    process.execPath,
    [join(wurzel, 'node_modules/prisma/build/index.js'), 'migrate', 'diff', '--from-schema', stand, '--to-schema', join(api, 'prisma/schema'), '--exit-code'],
    { cwd: api, encoding: 'utf8' },
  );
  if (diff.status === 2) fehler.push('Das Datenmodell hat sich geändert, aber es gibt keine Migration dafür. Anlegen mit: npm run db:migration -- <kurzname>');
  else if (diff.status !== 0) fehler.push(`Der Vergleich des Datenmodells ist fehlgeschlagen:\n${diff.stderr}`);
  else console.log('  Jede Änderung hat eine Migration.');
}

// ---------------------------------------------------------------- 7
schritt('Oberfläche: Typen und Build');
const web = join(wurzel, 'kern/web');
ausfuehren('Typprüfung der Oberfläche', join(wurzel, 'node_modules/typescript/bin/tsc'), ['-p', 'tsconfig.json', '--noEmit'], { cwd: web }) &&
  ausfuehren('Build der Oberfläche', join(wurzel, 'node_modules/vite/bin/vite.js'), ['build', '--logLevel', 'error'], { cwd: web });

// ---------------------------------------------------------------- 8
schritt('API startet ohne Datenbank');
if (apiGebaut) {
  if (ausfuehren('Prüfstart der API', join(api, 'dist/kern/api/src/main.js'), [], { cwd: api, env: { PRUEFSTART: '1' } })) {
    console.log('  Alle Bausteine lassen sich zusammenstecken.');
  }
} else {
  console.log('  übersprungen, weil der Build der API fehlgeschlagen ist');
}

// ---------------------------------------------------------------- Ergebnis
console.log('');
for (const w of warnungen) console.log(`  [Hinweis] ${w}`);
if (fehler.length) {
  console.log(`\n${fehler.length} Fehler:\n`);
  for (const f of fehler) console.log(`  [Fehler] ${f}\n`);
  console.log('Die Prüfung ist nicht bestanden. Erst beheben, dann ausrollen.');
  process.exit(1);
}
console.log(`Prüfung bestanden${warnungen.length ? ` (${warnungen.length} Hinweise)` : ''}.`);
