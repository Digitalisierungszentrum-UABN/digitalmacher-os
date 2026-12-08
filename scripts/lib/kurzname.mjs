// Name und technischer Kurzname der Plattform aus docs/plattform.md (Abschnitt „Vision“).
// Der Kurzname steckt in den Namen bei Hetzner und in Coolify: Server, Firewall, Storage Box
// (backup-<kurzname>), Datenbank (<kurzname>-datenbank), API, Web, Volume (<kurzname>-dateien).
//
// Fehlt er (Installationen von vor dem 8. Dezember 2026), gilt „plattform“. Das ist wichtig: Die
// Skripte finden Vorhandenes über den Namen wieder. Ein anderer Name würde alles neu anlegen.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abschnitt } from './markdown.mjs';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const KURZNAME_MUSTER = /^[a-z][a-z0-9-]{0,28}[a-z0-9]$/;

/** { kurz, name, gesetzt }: kurz z. B. „dashboard“, name z. B. „Dashboard“. */
export function plattformNamen(datei = join(wurzel, 'docs', 'plattform.md')) {
  let text = '';
  try {
    text = readFileSync(datei, 'utf8');
  } catch {
    // keine plattform.md: Standard
  }
  // Vision-Tabelle hat einen leeren Kopf (| | |): erste Spalte = Frage, zweite = Antwort
  const zeilen = abschnitt(text, 'Vision').filter((z) => z.trim().startsWith('|'));
  const wert = (frage) => {
    const z = zeilen.find((x) => x.replace(/^\|\s*/, '').toLowerCase().startsWith(frage.toLowerCase()));
    return z ? (z.split('|')[2] ?? '').trim().replace(/`/g, '') : '';
  };
  const name = wert('Name der Plattform');
  const kurz = wert('Kurzname').toLowerCase();
  if (KURZNAME_MUSTER.test(kurz)) return { kurz, name: name || kurz, gesetzt: true };
  return { kurz: 'plattform', name: 'Plattform', gesetzt: false };
}

/** Eine Zeile für die Ausgabe der Skripte: welche Namen gelten und woher. */
export function namenHinweis(pn = plattformNamen()) {
  return pn.gesetzt
    ? `Kurzname „${pn.kurz}“ (aus docs/plattform.md)`
    : 'Kein Kurzname in docs/plattform.md (Vision), deshalb Namen mit „plattform“';
}

