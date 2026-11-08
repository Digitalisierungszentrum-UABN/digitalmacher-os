import { useMemo, useState, type ReactNode } from 'react';
import { Suchfeld } from './formular';
import { Leerzustand } from './grundlagen';
import { Icon, type IconName } from './icons';
import { Werkzeugleiste } from './seite';

export interface Spalte<Z> {
  titel: string;
  wert: (zeile: Z) => ReactNode;
  /** Wenn gesetzt, lässt sich nach dieser Spalte sortieren. */
  sortieren?: (zeile: Z) => string | number | null | undefined;
  breite?: string;
}

/**
 * Liste mit optionaler Suche, Sortierung und Pflicht-Leerzustand.
 *
 * <Tabelle
 *   zeilen={aufgaben}
 *   schluessel={(a) => a.id}
 *   spalten={[{ titel: 'Titel', wert: (a) => a.titel, sortieren: (a) => a.titel }]}
 *   suche={(a) => a.titel}
 *   leer={{ titel: 'Noch keine Aufgaben', text: 'Lege die erste Aufgabe an.' }}
 * />
 */
export function Tabelle<Z>({
  zeilen,
  spalten,
  schluessel,
  leer,
  suche,
  aktionen,
  onZeileKlick,
}: {
  zeilen: Z[];
  spalten: Spalte<Z>[];
  schluessel: (zeile: Z) => string;
  /** Pflicht: was zu sehen ist, wenn es (noch) nichts gibt. */
  leer: { titel: string; text: string; icon?: IconName | string; aktion?: ReactNode };
  /** Text, in dem gesucht wird. Ohne Angabe gibt es kein Suchfeld. */
  suche?: (zeile: Z) => string;
  /** Rechts in der Werkzeugleiste, z. B. Filter oder Export. */
  aktionen?: ReactNode;
  onZeileKlick?: (zeile: Z) => void;
}) {
  const [begriff, setBegriff] = useState('');
  const [sortierung, setSortierung] = useState<{ spalte: number; absteigend: boolean } | null>(null);

  const sichtbar = useMemo(() => {
    let ergebnis = zeilen;
    if (suche && begriff.trim()) {
      const b = begriff.trim().toLowerCase();
      ergebnis = ergebnis.filter((z) => suche(z).toLowerCase().includes(b));
    }
    const sort = sortierung && spalten[sortierung.spalte]?.sortieren;
    if (sort && sortierung) {
      ergebnis = [...ergebnis].sort((a, b) => {
        const wa = sort(a) ?? '';
        const wb = sort(b) ?? '';
        const v = typeof wa === 'number' && typeof wb === 'number' ? wa - wb : String(wa).localeCompare(String(wb), 'de');
        return sortierung.absteigend ? -v : v;
      });
    }
    return ergebnis;
  }, [zeilen, suche, begriff, sortierung, spalten]);

  const werkzeug = suche || aktionen ? (
    <Werkzeugleiste rechts={aktionen}>{suche ? <Suchfeld wert={begriff} onAendern={setBegriff} /> : null}</Werkzeugleiste>
  ) : null;

  if (zeilen.length === 0) {
    return (
      <div className="k-tabelle-rahmen">
        <Leerzustand {...leer} />
      </div>
    );
  }

  return (
    <div>
      {werkzeug}
      <div className="k-tabelle-rahmen">
        {sichtbar.length === 0 ? (
          <Leerzustand icon="suche" titel="Nichts gefunden" text={`Kein Eintrag passt zu „${begriff}“.`} />
        ) : (
          <table className="k-tabelle">
            <thead>
              <tr>
                {spalten.map((s, i) => (
                  <th key={s.titel} style={s.breite ? { width: s.breite } : undefined} aria-sort={sortierung?.spalte === i ? (sortierung.absteigend ? 'descending' : 'ascending') : undefined}>
                    {s.sortieren ? (
                      <button type="button" onClick={() => setSortierung((v) => ({ spalte: i, absteigend: v?.spalte === i ? !v.absteigend : false }))}>
                        {s.titel}
                        <Icon name="sortieren" groesse={13} />
                      </button>
                    ) : (
                      s.titel
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sichtbar.map((z) => (
                <tr
                  key={schluessel(z)}
                  className={onZeileKlick ? 'klickbar' : undefined}
                  onClick={onZeileKlick ? () => onZeileKlick(z) : undefined}
                  tabIndex={onZeileKlick ? 0 : undefined}
                  onKeyDown={onZeileKlick ? (e) => e.key === 'Enter' && onZeileKlick(z) : undefined}
                >
                  {spalten.map((s) => (
                    <td key={s.titel}>{s.wert(z)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
