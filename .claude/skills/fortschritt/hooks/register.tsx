// Fortschritts-Panel für Digitalmacher-OS: zeigt neben dem Chat, wie weit die Plattform ist.
// Liest nur docs/plattform.md, schreibt nichts und meldet nichts nach außen.
// Fällt das Panel weg (z. B. weil sich die Schnittstelle für Mods ändert), geht nichts verloren:
// /wo-stehe-ich liest denselben Stand.

import { atom, read, update } from 'claude-code';
import type { EngineInterface, Register } from 'claude-code';
import { standLesen, type Ampel } from './stand';

const PANEL = 'digitalmacher-fortschritt';
const DATEI = 'docs/plattform.md';
const fassung = atom({ plugin: 'digitalmacher-fortschritt', key: 'fassung' } as const, 0, { shape: 'fassung-1' });

const ZEICHEN: Record<Ampel, string> = { erledigt: '✓', gelb: '◐', offen: '○' };
const FARBE: Record<Ampel, 'success' | 'warning' | 'inactive'> = { erledigt: 'success', gelb: 'warning', offen: 'inactive' };

async function dateiLesen($: EngineInterface): Promise<string | null> {
  try {
    return await $.fs.read(DATEI);
  } catch {
    return null;
  }
}

export const register: Register = (on) => {
  on('session.start', async ($, e, next) => {
    const weiter = await next(e);
    await $.command.register({ name: 'fortschritt', description: 'Fortschritt der Plattform neben dem Chat anzeigen' });
    // Nur in einer Installation mit noch offenen Schritten von selbst öffnen.
    const stand = standLesen(await dateiLesen($));
    if (stand.schritte.length && stand.aktuell) void $.ui.open({ id: PANEL, title: 'Plattform' });
    return weiter;
  });

  on('command.run', { command: 'fortschritt' }, async ($) => {
    await update($, fassung, (n) => n + 1);
    const { isPlaced } = await $.ui.open({ id: PANEL, title: 'Plattform' });
    return { text: isPlaced ? 'Fortschritt geöffnet.' : 'Diese Oberfläche zeigt keine Panels. Nutze /wo-stehe-ich.' };
  });

  // Ändert Claude docs/plattform.md, zeichnet das Panel neu. Das Panel beobachtet nur:
  // Scheitert hier etwas, läuft der Werkzeugaufruf unverändert weiter (.catch).
  on('tool.call', async ($, e, next) => {
    const ergebnis = await next(e);
    const pfad = 'file_path' in e && typeof e.file_path === 'string' ? e.file_path.replace(/\\/g, '/') : '';
    if (pfad.endsWith(DATEI)) await update($, fassung, (n) => n + 1);
    return ergebnis;
  }).catch(($, e, next) => next(e));

  on('ui.render', { component: 'Pane', requestId: PANEL }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e);
    await read($, fassung);
    const stand = standLesen(await dateiLesen($));

    if (!stand.schritte.length) {
      return (
        <Box flexDirection="column" gap="sm">
          <Text dimColor>In diesem Ordner liegt keine Installation von Digitalmacher-OS (docs/plattform.md fehlt).</Text>
        </Box>
      );
    }

    return (
      <Box flexDirection="column" gap="sm">
        {!stand.ausgefuellt ? <Text color="warning">Noch nicht begonnen. Starte mit /plattform-einrichten.</Text> : null}
        {stand.sicherheitshinweise.length ? (
          <Box flexDirection="column">
            <Text color="error" weight="bold">
              {stand.sicherheitshinweise.length === 1 ? '1 Sicherheitshinweis offen' : `${stand.sicherheitshinweise.length} Sicherheitshinweise offen`}
            </Text>
            {stand.sicherheitshinweise.slice(0, 3).map((hinweis) => (
              <Text color="error">· {hinweis}</Text>
            ))}
          </Box>
        ) : null}
        <Box flexDirection="column">
          {stand.schritte.map((s) => {
            const istAktuell = stand.aktuell?.nr === s.nr;
            return (
              <Box flexDirection="column">
                <Text color={FARBE[s.ampel]} weight={istAktuell ? 'bold' : 'regular'}>
                  {ZEICHEN[s.ampel]} {s.nr} {s.titel}
                </Text>
                {istAktuell
                  ? s.offen.slice(0, 4).map((o) => (
                      <Text dimColor>
                        {'    '}offen: {o}
                      </Text>
                    ))
                  : null}
              </Box>
            );
          })}
        </Box>
        {stand.aktuell ? (
          <Text>
            Als Nächstes: <Text weight="bold">{stand.aktuell.skill}</Text>
          </Text>
        ) : (
          <Text color="success">Alle Schritte erledigt. Regelmäßig /plattform-check.</Text>
        )}
        {stand.offenePunkte.length ? <Text dimColor>{stand.offenePunkte.length} offene Punkte in docs/plattform.md</Text> : null}
        <Text dimColor>Ausführlich: /wo-stehe-ich</Text>
      </Box>
    );
  });
};
