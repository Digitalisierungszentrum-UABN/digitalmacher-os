// Hook vor jedem Werkzeugaufruf von Claude: blockiert Zugriffe auf Zugänge und Geheimnisse.
// Eingerichtet in .claude/settings.json. Ergänzt die Lese-Verbote dort, ist aber keine harte
// Grenze: Unter Windows ohne WSL kann ein Umweg sie umgehen. Deshalb gilt zusätzlich die Regel
// in CLAUDE.md, Geheimnisse nie zu lesen oder auszugeben.

import { readFileSync } from 'node:fs';

let eingabe = {};
try {
  eingabe = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}
const ti = eingabe.tool_input ?? {};
const text = [ti.file_path, ti.path, ti.pattern, ti.command, ti.glob].filter(Boolean).join(' ').replace(/\\/g, '/');

const VERBOTEN = [
  [/digitalmacher-os\/zugaenge\.env|\.config\/digitalmacher-os/i, 'die Datei der Zugänge'],
  [/(^|[\s/"'=])\.env(?!\.example)(\.[\w-]+)?(?=$|[\s"'])/i, 'eine .env-Datei'],
  [/zugang(\.mjs)?\s+(--\s+)?(zeigen|kopieren)/i, 'das Anzeigen oder Kopieren eines Zugangs'],
  [/Get-Clipboard|pbpaste|xclip\s+(-o|-out)|wl-paste|\bxsel\b/i, 'die Zwischenablage'],
  // Diese Knöpfe des Assistenten bedient nur die Person, nie Claude.
  [/\/api\/(kopieren|ssh-schluessel)/i, 'Funktionen des Assistenten, die nur die Person bedient'],
  [/\b(printenv|Get-ChildItem\s+env:|\bset\s*$|\benv\s*$)/i, 'das Auflisten von Umgebungsvariablen'],
  [/\.(pem|key)(\s|$|")|id_(ed25519|rsa|ecdsa)(?!\.pub)\b/i, 'einen privaten Schlüssel'],
];

for (const [muster, was] of VERBOTEN) {
  if (muster.test(text)) {
    console.error(
      `Blockiert: Zugriff auf ${was}. Geheimnisse liest Claude nie. ` +
        'Skripte unter scripts/ lesen Zugänge selbst und zeigen nur Ergebnisse. ' +
        'Werte trägt die Person im Assistenten ein (npm run assistent:zeige -- --art du --titel "…" --zugang <NAME>), ' +
        'nur wenn er nicht läuft im eigenen Terminal: npm run zugang -- setzen <NAME>',
    );
    process.exit(2);
  }
}
process.exit(0);
