import { useState } from 'react';
import type { Profil } from '@kern/vertrag';
import { api, Datei, Hinweis, Knopf, Reihe, Stapel, Statusmarke, Tabelle, Text, useMeldung } from '../ui';
import { useProfil } from '../ui/kontext';

/**
 * Format von docs/profil-vorschlag.json (erstellt von /profil in Claude Code):
 * { "erstelltAm": "2026-11-08", "felder": [{ "feld": "identitaet.adresse", "wert": "…", "quelle": "https://…/impressum", "sicherheit": "sicher" }] }
 */
interface VorschlagFeld {
  feld: string;
  wert: unknown;
  quelle?: string;
  sicherheit?: 'sicher' | 'vermutet';
}

function anzeigen(wert: unknown): string {
  if (wert === undefined || wert === null || wert === '') return '–';
  if (Array.isArray(wert)) return wert.map((w) => (typeof w === 'object' ? Object.values(w as object).join(': ') : String(w))).join(', ');
  return typeof wert === 'object' ? JSON.stringify(wert) : String(wert);
}

function lesen(profil: Profil, feld: string): unknown {
  const [bereich, name] = feld.split('.');
  return (profil as unknown as Record<string, Record<string, unknown>>)[bereich]?.[name];
}

export function ProfilVorschlagEinlesen({ onFertig }: { onFertig: (neu?: Profil) => void }) {
  const profil = useProfil();
  const melden = useMeldung();
  const [felder, setFelder] = useState<VorschlagFeld[] | null>(null);
  const [gewaehlt, setGewaehlt] = useState<Set<string>>(new Set());
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);

  async function dateiLesen(datei: File | null) {
    if (!datei) return;
    setFehler(null);
    try {
      const inhalt = JSON.parse(await datei.text()) as { felder?: VorschlagFeld[] };
      const gueltig = (inhalt.felder ?? []).filter((f) => typeof f.feld === 'string' && /^[a-z]+\.[a-zA-Z]+$/.test(f.feld));
      if (!gueltig.length) throw new Error('Die Datei enthält keine Felder. Erwartet wird docs/profil-vorschlag.json aus /profil.');
      setFelder(gueltig);
      setGewaehlt(new Set(gueltig.filter((f) => f.sicherheit !== 'vermutet').map((f) => f.feld)));
    } catch (e) {
      setFehler(e instanceof SyntaxError ? 'Die Datei ist kein gültiges JSON.' : e instanceof Error ? e.message : String(e));
    }
  }

  async function uebernehmen() {
    if (!felder) return;
    setLaedt(true);
    setFehler(null);
    try {
      const neu = structuredClone(profil) as unknown as Record<string, Record<string, unknown>>;
      for (const f of felder.filter((f) => gewaehlt.has(f.feld))) {
        const [bereich, name] = f.feld.split('.');
        neu[bereich] = { ...(neu[bereich] ?? {}), [name]: f.wert };
      }
      const gespeichert = await api.put<Profil>('/profil', neu);
      melden(`${gewaehlt.size} Felder übernommen`);
      onFertig(gespeichert);
    } catch (e) {
      setFehler(e instanceof Error ? e.message : String(e));
    } finally {
      setLaedt(false);
    }
  }

  return (
    <Stapel>
      <Text leise>
        In Claude Code erstellt <code>/profil</code> aus der Website einen Vorschlag (<code>docs/profil-vorschlag.json</code>). Hier prüfst du jedes Feld und
        übernimmst nur, was stimmt. Logos lädst du danach oben im Profil hoch.
      </Text>
      {!felder ? <Datei label="Vorschlag auswählen" annehmen="application/json,.json" onAendern={(d) => void dateiLesen(d)} /> : null}
      {fehler ? <Hinweis ton="fehler"><p>{fehler}</p></Hinweis> : null}
      {felder ? (
        <Tabelle
          zeilen={felder}
          schluessel={(f) => f.feld}
          leer={{ titel: 'Keine Felder', text: 'Der Vorschlag enthält keine Felder.' }}
          onZeileKlick={(f) =>
            setGewaehlt((g) => {
              const neu = new Set(g);
              if (neu.has(f.feld)) neu.delete(f.feld);
              else neu.add(f.feld);
              return neu;
            })
          }
          spalten={[
            { titel: 'Übernehmen', wert: (f) => (gewaehlt.has(f.feld) ? <Statusmarke ton="gut">ja</Statusmarke> : <Statusmarke>nein</Statusmarke>), breite: '110px' },
            { titel: 'Feld', wert: (f) => f.feld },
            { titel: 'Bisher', wert: (f) => anzeigen(lesen(profil, f.feld)) },
            { titel: 'Vorschlag', wert: (f) => anzeigen(f.wert) },
            {
              titel: 'Quelle',
              wert: (f) => (
                <>
                  {f.sicherheit === 'vermutet' ? <Statusmarke ton="warnung">vermutet</Statusmarke> : null}{' '}
                  {f.quelle?.startsWith('http') ? (
                    <a href={f.quelle} target="_blank" rel="noreferrer">
                      Seite
                    </a>
                  ) : (
                    f.quelle ?? '–'
                  )}
                </>
              ),
            },
          ]}
        />
      ) : null}
      <Reihe>
        <Knopf onClick={() => onFertig()}>Abbrechen</Knopf>
        {felder ? (
          <Knopf art="primaer" onClick={() => void uebernehmen()} laedt={laedt} deaktiviert={gewaehlt.size === 0}>
            {gewaehlt.size} Felder übernehmen
          </Knopf>
        ) : null}
      </Reihe>
    </Stapel>
  );
}
