// Verbindungen zwischen Modulen: Prüfen der Beschreibungen, Stand für docs/schnittstellen.json,
// Vergleich mit dem letzten Stand (nichts darf stillschweigend inkompatibel werden) und die
// Übersicht docs/schnittstellen.md, die Claude vor jedem neuen Modul liest.

export const NAME = /^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/;
export const FELDTYPEN = ['text', 'zahl', 'datum', 'ja-nein', 'liste', 'objekt'];

/** Prüft die Beschreibungen im Manifest. Gibt Meldungen zurück (leer = in Ordnung). */
export function manifestPruefen(m) {
  const meldungen = [];
  const felderPruefen = (wo, felder) => {
    if (felder === undefined) return;
    if (typeof felder !== 'object' || felder === null || Array.isArray(felder)) {
      meldungen.push(`${wo} muss ein Objekt sein: { feldname: { typ: 'text', pflicht: true } }.`);
      return;
    }
    for (const [feld, f] of Object.entries(felder)) {
      if (!FELDTYPEN.includes(f?.typ)) meldungen.push(`${wo}.${feld}: typ muss ${FELDTYPEN.join(', ')} sein.`);
    }
  };
  const liste = (feld, pruefen) => {
    if (m[feld] === undefined) return;
    if (!Array.isArray(m[feld])) return meldungen.push(`${feld} muss eine Liste sein.`);
    m[feld].forEach(pruefen);
  };
  const beschrieben = (feld) => (s, i) => {
    if (typeof s === 'string') {
      return meldungen.push(`${feld}[${i}] „${s}“ ist nur ein Name. Seit November 2026 mit Beschreibung: { name: '${s}', beschreibung: '…', … } (docs/modulvertrag.md).`);
    }
    if (!NAME.test(s?.name ?? '')) meldungen.push(`${feld}[${i}]: name in der Form objekt.taetigkeit, z. B. 'aufgabe.anlegen'.`);
    if (typeof s?.beschreibung !== 'string' || s.beschreibung.trim().length < 10) meldungen.push(`${feld} „${s?.name}“: beschreibung fehlt (ein ganzer Satz).`);
    return undefined;
  };
  liste('bietetAn', (s, i) => {
    beschrieben('bietetAn')(s, i);
    if (typeof s === 'object' && s) {
      felderPruefen(`bietetAn „${s.name}“ eingabe`, s.eingabe);
      felderPruefen(`bietetAn „${s.name}“ antwort`, s.antwort);
      if (s.ohnePerson !== undefined && typeof s.ohnePerson !== 'boolean') meldungen.push(`bietetAn „${s.name}“: ohnePerson ist true oder false.`);
    }
  });
  liste('meldet', (e, i) => {
    beschrieben('meldet')(e, i);
    if (typeof e === 'object' && e) felderPruefen(`meldet „${e.name}“ daten`, e.daten);
  });
  for (const feld of ['nutzt', 'hoert']) {
    liste(feld, (n) => {
      if (typeof n !== 'string' || !NAME.test(n)) meldungen.push(`${feld} ist eine Liste von Namen der Form objekt.taetigkeit, z. B. 'aufgabe.anlegen'.`);
    });
  }
  return meldungen;
}

/** Stand aller Verbindungen aus den Manifesten (sortiert, damit der Vergleich im Git ruhig bleibt). */
export function standErmitteln(manifeste) {
  const schnittstellen = {};
  const ereignisse = {};
  for (const m of manifeste) {
    for (const s of m.bietetAn ?? []) {
      if (typeof s !== 'object') continue;
      schnittstellen[s.name] = {
        modul: m.id,
        beschreibung: s.beschreibung,
        ohnePerson: Boolean(s.ohnePerson),
        eingabe: s.eingabe ?? {},
        antwort: s.antwort ?? {},
        genutztVon: manifeste.filter((x) => x.nutzt?.includes(s.name)).map((x) => x.id),
      };
    }
    for (const e of m.meldet ?? []) {
      if (typeof e !== 'object') continue;
      ereignisse[e.name] = {
        modul: m.id,
        beschreibung: e.beschreibung,
        daten: e.daten ?? {},
        gehoertVon: manifeste.filter((x) => x.hoert?.includes(e.name)).map((x) => x.id),
      };
    }
  }
  return { schnittstellen: sortiert(schnittstellen), ereignisse: sortiert(ereignisse) };
}

function sortiert(objekt) {
  return Object.fromEntries(Object.keys(objekt).sort().map((k) => [k, objekt[k]]));
}

/**
 * Inkompatible Änderungen gegenüber dem letzten Stand. Erweitern ist erlaubt
 * (neue Schnittstelle, neues freiwilliges Eingabefeld, neues Antwortfeld).
 */
export function inkompatibel(alt, neu) {
  const funde = [];
  const felder = (wo, a = {}, n = {}, { eingabe }) => {
    for (const [feld, f] of Object.entries(a)) {
      const g = n[feld];
      if (!g) funde.push(`${wo}: Feld „${feld}“ ist weggefallen.`);
      else if (g.typ !== f.typ) funde.push(`${wo}: Feld „${feld}“ hat den Typ von ${f.typ} zu ${g.typ} geändert.`);
      else if (eingabe && !f.pflicht && g.pflicht) funde.push(`${wo}: Feld „${feld}“ ist jetzt Pflicht.`);
      else if (!eingabe && f.pflicht && !g.pflicht) funde.push(`${wo}: Feld „${feld}“ ist nicht mehr immer da.`);
    }
    if (eingabe) {
      for (const [feld, g] of Object.entries(n)) {
        if (!a[feld] && g.pflicht) funde.push(`${wo}: neues Pflichtfeld „${feld}“. Bisherige Aufrufe geben es nicht mit.`);
      }
    }
  };
  for (const [name, a] of Object.entries(alt.schnittstellen ?? {})) {
    const n = neu.schnittstellen[name];
    if (!n) {
      funde.push({ name, nutzer: a.genutztVon, text: `Schnittstelle „${name}“ (${a.modul}) gibt es nicht mehr.` });
      continue;
    }
    const vorher = funde.length;
    felder(`„${name}“ eingabe`, a.eingabe, n.eingabe, { eingabe: true });
    felder(`„${name}“ antwort`, a.antwort, n.antwort, { eingabe: false });
    if (a.ohnePerson && !n.ohnePerson) funde.push(`„${name}“: ohnePerson ist weggefallen. Zeitpläne anderer Module können sie nicht mehr aufrufen.`);
    for (let i = vorher; i < funde.length; i++) funde[i] = { name, nutzer: n.genutztVon, text: funde[i] };
  }
  for (const [name, a] of Object.entries(alt.ereignisse ?? {})) {
    const n = neu.ereignisse[name];
    if (!n) {
      funde.push({ name, nutzer: a.gehoertVon, text: `Ereignis „${name}“ (${a.modul}) gibt es nicht mehr.` });
      continue;
    }
    const vorher = funde.length;
    felder(`Ereignis „${name}“ daten`, a.daten, n.daten, { eingabe: false });
    for (let i = vorher; i < funde.length; i++) funde[i] = { name, nutzer: n.gehoertVon, text: funde[i] };
  }
  return funde;
}

/** Übersicht für Menschen und für Claude vor dem Bau eines Moduls. */
export function markdown(stand, tabellen = []) {
  const zeilen = [
    '# Verbindungen zwischen Modulen',
    '',
    'Erzeugt von `npm run pruefen` aus Manifesten und Tabellen der Module. Nicht von Hand ändern.',
    'Regeln: `docs/modulvertrag.md`, Abschnitt „Verbindungen zwischen Modulen“.',
    '',
    ...datenAbschnitt(tabellen),
    '## Schnittstellen',
    '',
  ];
  const felder = (titel, f) => {
    const eintraege = Object.entries(f ?? {});
    if (!eintraege.length) return;
    zeilen.push(`${titel}:`, '');
    for (const [name, x] of eintraege) zeilen.push(`- \`${name}\` (${x.typ}${x.pflicht ? ', Pflicht' : ''})${x.beschreibung ? `: ${x.beschreibung}` : ''}`);
    zeilen.push('');
  };
  const schnittstellen = Object.entries(stand.schnittstellen);
  if (!schnittstellen.length) zeilen.push('Noch keine.', '');
  for (const [name, s] of schnittstellen) {
    zeilen.push(`### \`${name}\``, '', `${s.beschreibung}`, '');
    zeilen.push(`- Bietet an: \`${s.modul}\``);
    zeilen.push(`- Genutzt von: ${s.genutztVon.length ? s.genutztVon.map((x) => `\`${x}\``).join(', ') : 'noch niemand'}`);
    zeilen.push(`- Ohne angemeldete Person aufrufbar: ${s.ohnePerson ? 'ja' : 'nein'}`, '');
    felder('Eingabe', s.eingabe);
    felder('Antwort', s.antwort);
  }
  zeilen.push('## Ereignisse', '');
  const ereignisse = Object.entries(stand.ereignisse);
  if (!ereignisse.length) zeilen.push('Noch keine.', '');
  for (const [name, e] of ereignisse) {
    zeilen.push(`### \`${name}\``, '', `${e.beschreibung}`, '');
    zeilen.push(`- Meldet: \`${e.modul}\``);
    zeilen.push(`- Reagieren: ${e.gehoertVon.length ? e.gehoertVon.map((x) => `\`${x}\``).join(', ') : 'noch niemand'}`, '');
    felder('Daten', e.daten);
  }
  return zeilen.join('\n').replace(/\n+$/, '\n');
}

// ---------------------------------------------------------------- Daten der Module
// Damit Claude vor einem neuen Modul oder einem Ausbau sieht, was andere Module schon pflegen,
// und die Prüfung einen Hinweis geben kann, wenn zwei Module offenbar dasselbe führen.

const STANDARDFELDER = new Set(['id', 'erstelltAm', 'geaendertAm', 'erstelltVon', 'geaendertVon']);

/** Kennzeichnende Felder: Teilen zwei Tabellen mindestens zwei davon, pflegen sie vermutlich dasselbe. */
const KENNFELDER = ['email', 'telefon', 'mobil', 'kennzeichen', 'fahrgestell', 'iban', 'kundennummer', 'steuernummer', 'ustid', 'strasse', 'plz', 'adresse', 'firma', 'geburtsdatum', 'vorname', 'nachname'];

function pascal(id) {
  return id
    .split('-')
    .map((t) => t[0].toUpperCase() + t.slice(1))
    .join('');
}

/** Tabellen aus api/daten.prisma eines Moduls: Name, Beschreibung (///-Kommentar darüber), Felder. */
export function tabellenLesen(modulId, text) {
  const ergebnis = [];
  for (const t of text.matchAll(/((?:^[ \t]*\/\/\/.*\n)*)^model\s+(\w+)\s*\{([\s\S]*?)^\}/gm)) {
    const beschreibung = t[1]
      .split('\n')
      .map((z) => z.replace(/^\s*\/\/\/\s?/, '').trim())
      .filter(Boolean)
      .join(' ');
    const felder = t[3]
      .split('\n')
      .map((z) => z.trim())
      .filter((z) => z && !z.startsWith('@@') && !z.startsWith('//'))
      .map((z) => z.match(/^(\w+)\s+(\w+)/))
      .filter(Boolean)
      .map((z) => ({ name: z[1], typ: z[2] }));
    ergebnis.push({ modul: modulId, name: t[2], kurz: t[2].replace(new RegExp(`^${pascal(modulId)}`), '') || t[2], beschreibung, felder });
  }
  return ergebnis;
}

function stamm(wort) {
  return wort.toLowerCase().replace(/(en|er|e|n|s)$/, '');
}

/** Paare von Tabellen aus verschiedenen Modulen, die vermutlich dasselbe pflegen. */
export function aehnlicheDaten(tabellen, geprueft = []) {
  const bewusst = (a, b) => geprueft.some((g) => Array.isArray(g.module) && g.module.includes(a) && g.module.includes(b));
  const kennfelder = (t) => new Set(t.felder.filter((f) => !STANDARDFELDER.has(f.name)).flatMap((f) => KENNFELDER.filter((k) => f.name.toLowerCase().includes(k))));
  const funde = [];
  for (let i = 0; i < tabellen.length; i++) {
    for (let j = i + 1; j < tabellen.length; j++) {
      const a = tabellen[i];
      const b = tabellen[j];
      if (a.modul === b.modul || bewusst(a.modul, b.modul)) continue;
      const gemeinsam = [...kennfelder(a)].filter((k) => kennfelder(b).has(k));
      if (stamm(a.kurz).length >= 4 && stamm(a.kurz) === stamm(b.kurz)) funde.push({ a, b, grund: `gleicher Name „${a.kurz}“` });
      else if (gemeinsam.length >= 2) funde.push({ a, b, grund: `beide mit ${gemeinsam.join(', ')}` });
    }
  }
  return funde;
}

/** Abschnitt „Daten der Module“ für docs/schnittstellen.md */
export function datenAbschnitt(tabellen) {
  const zeilen = ['## Daten der Module', '', 'Was jedes Modul in eigenen Tabellen pflegt. Vor einem neuen Modul oder einem Ausbau prüfen: Führt ein anderes Modul das schon?', ''];
  if (!tabellen.length) return [...zeilen, 'Noch keine.', ''];
  for (const modul of [...new Set(tabellen.map((t) => t.modul))].sort()) {
    zeilen.push(`### ${modul}`, '');
    for (const t of tabellen.filter((x) => x.modul === modul)) {
      const felder = t.felder.filter((f) => !STANDARDFELDER.has(f.name)).map((f) => `\`${f.name}\``);
      zeilen.push(`- **${t.kurz}**${t.beschreibung ? `: ${t.beschreibung}` : ''}${felder.length ? ` Felder: ${felder.join(', ')}` : ''}`);
    }
    zeilen.push('');
  }
  return zeilen;
}
