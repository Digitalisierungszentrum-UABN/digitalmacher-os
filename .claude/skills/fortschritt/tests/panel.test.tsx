import { expect, test } from 'claude-code/testing';
import { standLesen } from '../hooks/stand';

const BEISPIEL = `# Unsere Plattform

## Pflichtpunkte

| Nr. | Punkt | Stand | Datum | Bemerkung |
|---|---|---|---|---|
| P1 | Haftungsausschluss bestätigt | grün | 08.11.2026 | |
| P2 | Repo privat | grün | 08.11.2026 | |
| P3 | Arbeitsrechner vollständig | grün | 08.11.2026 | |
| K1 | Konten auf das Unternehmen | grün | 08.11.2026 | |
| K2 | Passwort-Manager | grün | 08.11.2026 | |
| K4 | Server im Haus nur per VPN | grün (nicht nötig) | 08.11.2026 | Mietserver |
| S1 | Nur SSH-Schlüssel | grün | 08.11.2026 | |
| S4 | Sperre nach Fehl-Logins | rot | | |

## Module

| Modul | Zweck | Stellt bereit | Gesperrt seit |
|---|---|---|---|

## Sicherheitshinweise

| Hinweis | Seit | Stand |
|---|---|---|
| Coolify aktualisieren | 08.11.2026 | offen |
| Altes Paket ersetzt | 01.11.2026 | erledigt |

## Offene Punkte

- Zweiten Admin eintragen
`;

const PANEL = {
  plugin: 'digitalmacher-fortschritt',
  component: 'Pane',
  requestId: 'digitalmacher-fortschritt',
  props: { title: 'Plattform', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const;

test('der Stand wird den Schritten zugeordnet', async () => {
  const stand = standLesen(BEISPIEL);
  expect(stand.ausgefuellt).toBe(true);
  expect(stand.schritte.map((s) => s.ampel)).toEqual(['erledigt', 'erledigt', 'gelb', 'offen', 'offen', 'offen']);
  expect(stand.aktuell?.nr).toBe('2');
  // S2 fehlt in docs/plattform.md: Der Name kommt aus der Liste der Pflichtpunkte.
  expect(stand.aktuell?.offen[0]).toBe('S2 Kein Login als root mit Passwort');
  expect(stand.sicherheitshinweise).toEqual(['Coolify aktualisieren']);
  expect(stand.offenePunkte).toEqual(['Zweiten Admin eintragen']);
});

test('ohne docs/plattform.md gibt es keine Schritte', async () => {
  expect(standLesen(null).schritte.length).toBe(0);
  expect(standLesen('# Irgendein Projekt').schritte.length).toBe(0);
});

test('das Panel zeigt den aktuellen Schritt auf jeder Oberfläche', async ($, on) => {
  on('fs.read', () => ({ value: BEISPIEL }));
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANEL, surface });
    expect((await ui.find({ type: 'Text', text: /2 Server absichern/ }))?.text).toBe('◐ 2 Server absichern');
    expect(await ui.find({ type: 'Text', text: /1 Sicherheitshinweis offen/ })).toBeTruthy();
    expect(await ui.find({ type: 'Text', text: /\/plattform-einrichten/ })).toBeTruthy();
    await ui.unmount();
  }
});

test('ohne Installation sagt das Panel das', async ($, on) => {
  on('fs.read', () => {
    throw new Error('ENOENT');
  });
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' });
  expect(await ui.find({ type: 'Text', text: /keine Installation/ })).toBeTruthy();
  await ui.unmount();
});
