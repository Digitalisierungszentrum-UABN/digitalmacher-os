// Zugänge verwalten. NUR im eigenen Terminal ausführen, nicht mit „!“ in Claude Code:
// Was ein „!“-Befehl ausgibt, landet im Chat.
//
//   npm run zugang -- liste             zeigt, welche Zugänge eingetragen sind (ohne Werte)
//   npm run zugang -- setzen <NAME>     fragt den Wert verdeckt ab und speichert ihn
//   npm run zugang -- zeigen <NAME>     zeigt einen Wert, z. B. um ihn in den Passwort-Manager zu übernehmen
//   npm run zugang -- entfernen <NAME>
//   npm run zugang -- ort               zeigt, wo die Datei liegt

import { createInterface } from 'node:readline';
import { BEKANNT, entfernen, lesen, setzen, ZUGAENGE_DATEI } from './lib/zugaenge.mjs';

const [befehl, name] = process.argv.slice(2);

function verdecktFragen(frage) {
  return new Promise((fertig) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let gezeigt = false;
    rl._writeToOutput = (text) => {
      // Nur die Frage anzeigen, Eingaben als *
      if (!gezeigt) {
        process.stdout.write(text);
        gezeigt = true;
      } else if (text.includes('\n') || text.includes('\r')) {
        process.stdout.write('\n');
      } else {
        process.stdout.write('*');
      }
    };
    rl.question(frage, (antwort) => {
      rl.close();
      fertig(antwort.trim());
    });
  });
}

if (!process.stdin.isTTY && (befehl === 'setzen' || befehl === 'zeigen')) {
  console.error('Bitte in einem eigenen Terminal ausführen (z. B. im Terminal von VS Code), nicht über Claude.');
  process.exit(1);
}

switch (befehl) {
  case 'liste': {
    const werte = lesen();
    console.log(`Zugänge in ${ZUGAENGE_DATEI}:`);
    const namen = new Set([...Object.keys(BEKANNT), ...Object.keys(werte)]);
    for (const n of namen) console.log(`  ${werte[n] ? '[eingetragen]' : '[fehlt]      '} ${n}`);
    break;
  }
  case 'setzen': {
    if (!name) throw new Error('Name fehlt: npm run zugang -- setzen <NAME>');
    if (BEKANNT[name]) console.log(`${name}: ${BEKANNT[name]}`);
    const wert = await verdecktFragen(`Wert für ${name} einfügen und Enter drücken: `);
    if (!wert) {
      console.log('Nichts eingegeben, nichts geändert.');
      break;
    }
    setzen(name, wert);
    console.log(`${name} gespeichert (${wert.length} Zeichen).`);
    break;
  }
  case 'zeigen': {
    const wert = lesen()[name];
    console.log(wert ? `${name}=${wert}` : `${name} ist nicht eingetragen.`);
    console.log('Nach dem Übernehmen in den Passwort-Manager das Fenster leeren (cls bzw. clear).');
    break;
  }
  case 'entfernen':
    entfernen(name);
    console.log(`${name} entfernt.`);
    break;
  case 'ort':
    console.log(ZUGAENGE_DATEI);
    break;
  default:
    console.log('Aufruf: npm run zugang -- liste | setzen <NAME> | zeigen <NAME> | entfernen <NAME> | ort');
}
