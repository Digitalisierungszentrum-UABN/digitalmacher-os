// Findet die Module unter module/ (ohne module/_vorlage). Kein Eintrag von Hand nötig:
// Manifest (modul.ts), Seiten (web/index.tsx), Admin-Reiter (web/Einstellungen.tsx), Historie (HISTORIE.md).

import type { ComponentType } from 'react';
import type { Modul } from '@kern/vertrag';

type Komponente = { default: ComponentType };

const manifeste = import.meta.glob<{ default: Modul }>(['../../../module/*/modul.ts', '!../../../module/_*/**'], { eager: true });
const seiten = import.meta.glob<Komponente>(['../../../module/*/web/index.tsx', '!../../../module/_*/**']);
const einstellungen = import.meta.glob<Komponente>(['../../../module/*/web/Einstellungen.tsx', '!../../../module/_*/**']);
const historien = import.meta.glob<string>(['../../../module/*/HISTORIE.md', '!../../../module/_*/**'], {
  eager: true,
  query: '?raw',
  import: 'default',
});

function ordner(pfad: string): string {
  return pfad.split('/module/')[1].split('/')[0];
}

export interface ModulImFrontend {
  manifest: Modul;
  seiten?: () => Promise<Komponente>;
  einstellungen?: () => Promise<Komponente>;
  historie: string;
}

export const MODULE: ModulImFrontend[] = Object.entries(manifeste)
  .map(([pfad, m]) => {
    const id = ordner(pfad);
    const finde = <T,>(liste: Record<string, T>) => Object.entries(liste).find(([p]) => ordner(p) === id)?.[1];
    return {
      manifest: m.default,
      seiten: finde(seiten),
      einstellungen: finde(einstellungen),
      historie: finde(historien) ?? '',
    };
  })
  .sort((a, b) => a.manifest.name.localeCompare(b.manifest.name, 'de'));

export function modul(id: string): ModulImFrontend | undefined {
  return MODULE.find((m) => m.manifest.id === id);
}
