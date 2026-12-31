import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { UngespeichertProvider } from './ungespeichert';

// ---------- Bestätigung ----------

export interface BestaetigungFrage {
  titel: string;
  text: string;
  /** Beschriftung des bestätigenden Knopfs, z. B. „Löschen“ */
  bestaetigen?: string;
  /** Beschriftung des anderen Knopfs, sonst „Abbrechen“ */
  abbrechen?: string;
  /** Roter Knopf für Handlungen, die sich nicht rückgängig machen lassen */
  gefahr?: boolean;
}

type Fragen = (frage: BestaetigungFrage) => Promise<boolean>;
const BestaetigungKontext = createContext<Fragen | null>(null);

/**
 * Bestätigungsdialog, z. B. vor dem Löschen:
 *   const bestaetigen = useBestaetigung();
 *   if (await bestaetigen({ titel: 'Aufgabe löschen?', text: '„Angebot schreiben“ wird gelöscht.', bestaetigen: 'Löschen', gefahr: true })) { ... }
 */
export function useBestaetigung(): Fragen {
  const fragen = useContext(BestaetigungKontext);
  if (!fragen) throw new Error('useBestaetigung() nur innerhalb der Plattform verwenden.');
  return fragen;
}

export function DialogProvider({ children }: { children: ReactNode }) {
  const [frage, setFrage] = useState<(BestaetigungFrage & { antwort: (ja: boolean) => void }) | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const fragen = useCallback<Fragen>(
    (f) =>
      new Promise((antwort) => {
        setFrage({ ...f, antwort });
      }),
    [],
  );

  const verlassenFragen = useCallback(
    () =>
      fragen({
        titel: 'Änderungen nicht gespeichert',
        text: 'Auf dieser Seite gibt es Änderungen, die noch nicht gespeichert sind. Ohne Speichern gehen sie verloren.',
        bestaetigen: 'Ohne Speichern weiter',
        abbrechen: 'Weiter bearbeiten',
        gefahr: true,
      }),
    [fragen],
  );

  useEffect(() => {
    if (frage && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [frage]);

  function schliessen(ja: boolean) {
    dialog.current?.close();
    frage?.antwort(ja);
    setFrage(null);
  }

  return (
    <BestaetigungKontext.Provider value={fragen}>
      <MeldungProvider>
        <UngespeichertProvider fragen={verlassenFragen}>{children}</UngespeichertProvider>
        <dialog ref={dialog} className="k-dialog" onCancel={() => schliessen(false)} aria-labelledby="k-dialog-titel">
          {frage ? (
            <>
              <div className="k-dialog-inhalt">
                <h2 className="k-dialog-titel" id="k-dialog-titel">
                  {frage.titel}
                </h2>
                <p style={{ margin: 0 }}>{frage.text}</p>
              </div>
              <div className="k-dialog-aktionen">
                <button type="button" className="k-knopf k-knopf-sekundaer" onClick={() => schliessen(false)} autoFocus>
                  {frage.abbrechen ?? 'Abbrechen'}
                </button>
                <button type="button" className={`k-knopf ${frage.gefahr ? 'k-knopf-gefahr' : 'k-knopf-primaer'}`} onClick={() => schliessen(true)}>
                  {frage.bestaetigen ?? 'Bestätigen'}
                </button>
              </div>
            </>
          ) : null}
        </dialog>
      </MeldungProvider>
    </BestaetigungKontext.Provider>
  );
}

// ---------- Kurze Meldung ----------

type Melden = (text: string, art?: 'erfolg' | 'fehler') => void;
const MeldungKontext = createContext<Melden | null>(null);

/** Kurze Rückmeldung unten rechts, z. B. „Gespeichert“. */
export function useMeldung(): Melden {
  const melden = useContext(MeldungKontext);
  if (!melden) throw new Error('useMeldung() nur innerhalb der Plattform verwenden.');
  return melden;
}

function MeldungProvider({ children }: { children: ReactNode }) {
  const [meldungen, setMeldungen] = useState<{ id: number; text: string; art: 'erfolg' | 'fehler' }[]>([]);
  const zaehler = useRef(0);
  const melden = useCallback<Melden>((text, art = 'erfolg') => {
    const id = ++zaehler.current;
    setMeldungen((m) => [...m, { id, text, art }]);
    setTimeout(() => setMeldungen((m) => m.filter((x) => x.id !== id)), art === 'fehler' ? 6000 : 3000);
  }, []);
  return (
    <MeldungKontext.Provider value={melden}>
      {children}
      <div className="k-meldungen" role="status" aria-live="polite">
        {meldungen.map((m) => (
          <div key={m.id} className={`k-meldung${m.art === 'fehler' ? ' k-meldung-fehler' : ''}`}>
            {m.text}
          </div>
        ))}
      </div>
    </MeldungKontext.Provider>
  );
}
