import { Fragment, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Suchfeld } from './formular';
import { Leerzustand } from './grundlagen';
import { Icon, type IconName } from './icons';
import { Werkzeugleiste } from './seite';
import { useUngespeichert } from './ungespeichert';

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
 *   detail={(a, schliessen) => <AufgabeFormular aufgabe={a} onFertig={schliessen} />}
 * />
 *
 * Mit `detail` klappt ein Eintrag direkt unter seiner Zeile auf. Die Liste bleibt stehen; einen Sprung auf eine
 * andere Seite gibt es bewusst nicht. Es ist immer höchstens ein Eintrag offen. Soll der offene Eintrag in der
 * Adresse stehen, `offen` und `onOffen` setzen (Vorbild: module/aufgaben).
 */
export function Tabelle<Z>({
  zeilen,
  spalten,
  schluessel,
  leer,
  suche,
  aktionen,
  detail,
  offen,
  onOffen,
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
  /** Inhalt, der unter der Zeile aufklappt. `schliessen` klappt ihn wieder zu, z. B. nach dem Speichern. */
  detail?: (zeile: Z, schliessen: () => void) => ReactNode;
  /** Schlüssel der offenen Zeile, wenn die Seite ihn selbst verwaltet. */
  offen?: string | null;
  onOffen?: (schluessel: string | null) => void;
}) {
  const [eigenOffen, setEigenOffen] = useState<string | null>(null);
  const offeneZeile = detail ? (offen !== undefined ? offen : eigenOffen) : null;
  const setzeOffen = (k: string | null) => (onOffen ? onOffen(k) : setEigenOffen(k));
  const ungespeichert = useUngespeichert();
  const offeneRef = useRef<HTMLTableRowElement>(null);

  async function umschalten(k: string) {
    if (await ungespeichert.pruefen()) setzeOffen(k === offeneZeile ? null : k);
  }

  // Beim Aufklappen und bei einem Link auf einen Eintrag: erst den Inhalt in Sicht holen, dann seine Zeile
  useEffect(() => {
    if (!offeneZeile) return;
    offeneRef.current?.nextElementSibling?.scrollIntoView({ block: 'nearest' });
    offeneRef.current?.scrollIntoView({ block: 'nearest' });
  }, [offeneZeile]);

  const [begriff, setBegriff] = useState('');
  const [sortierung, setSortierung] = useState<{ spalte: number; absteigend: boolean } | null>(null);

  const sichtbar = useMemo(() => {
    let ergebnis = zeilen;
    if (suche && begriff.trim()) {
      const b = begriff.trim().toLowerCase();
      // Der offene Eintrag bleibt stehen, damit die Suche keine Eingaben verschluckt.
      ergebnis = ergebnis.filter((z) => schluessel(z) === offeneZeile || suche(z).toLowerCase().includes(b));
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
  }, [zeilen, suche, begriff, sortierung, spalten, schluessel, offeneZeile]);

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
                {detail ? <th className="k-tabelle-klapp" aria-label="Aufklappen" /> : null}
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
              {sichtbar.map((z) => {
                const k = schluessel(z);
                const istOffen = k === offeneZeile;
                return (
                  <Fragment key={k}>
                    <tr
                      ref={istOffen ? offeneRef : undefined}
                      className={detail ? `klickbar${istOffen ? ' offen' : ''}` : undefined}
                      onClick={detail ? (e) => !aufBedienelement(e) && void umschalten(k) : undefined}
                    >
                      {detail ? (
                        <td className="k-tabelle-klapp">
                          <button type="button" aria-expanded={istOffen} aria-label={istOffen ? 'Zuklappen' : 'Aufklappen'} onClick={() => void umschalten(k)}>
                            <Icon name="aufklappen" groesse={16} />
                          </button>
                        </td>
                      ) : null}
                      {spalten.map((s) => (
                        <td key={s.titel}>{s.wert(z)}</td>
                      ))}
                    </tr>
                    {detail && istOffen ? (
                      <tr className="k-tabelle-detailzeile">
                        <td colSpan={spalten.length + 1}>
                          <div className="k-tabelle-detail">{detail(z, () => setzeOffen(null))}</div>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/** Knöpfe, Links und Felder in einer Zeile behalten ihre eigene Wirkung und klappen nichts auf. */
function aufBedienelement(e: MouseEvent<HTMLElement>) {
  return (e.target as HTMLElement).closest('a, button, input, select, textarea, label') !== null;
}
