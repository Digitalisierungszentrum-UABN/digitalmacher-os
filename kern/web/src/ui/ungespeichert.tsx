import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useBlocker } from 'react-router';

/**
 * Warnung vor ungespeicherten Änderungen. Jedes `Formular` meldet sich hier selbst an, sobald jemand
 * etwas ändert; Module müssen dafür nichts tun. Gefragt wird beim Wechsel der Seite (auch „Zurück“ im
 * Browser), beim Wechsel eines Reiters, beim Zuklappen einer Zeile, beim Abmelden und beim Schließen des Tabs.
 */
interface Ungespeichert {
  /** Vom Formular: Es gibt ungespeicherte Änderungen. `zuruecksetzen` läuft, wenn sie verworfen werden. */
  anmelden: (id: string, zuruecksetzen: () => void) => void;
  /** Vom Formular: gespeichert oder geschlossen. */
  abmelden: (id: string) => void;
  /** Fragt nach, wenn es ungespeicherte Änderungen gibt. true: weitermachen, die Änderungen sind verworfen. */
  pruefen: () => Promise<boolean>;
  /** Verwirft ohne Nachfrage, z. B. nachdem der Eintrag gelöscht wurde. */
  verwerfen: () => void;
}

const UngespeichertKontext = createContext<Ungespeichert | null>(null);

/**
 *   const ungespeichert = useUngespeichert();
 *   if (await ungespeichert.pruefen()) schliessen();   // vor dem Schließen eines Bereichs
 *   ungespeichert.verwerfen();                         // nach dem Löschen des Eintrags
 */
export function useUngespeichert(): Ungespeichert {
  const wert = useContext(UngespeichertKontext);
  if (!wert) throw new Error('useUngespeichert() nur innerhalb der Plattform verwenden.');
  return wert;
}

export function UngespeichertProvider({ fragen, children }: { fragen: () => Promise<boolean>; children: ReactNode }) {
  const formulare = useRef(new Map<string, () => void>());

  const verwerfen = useCallback(() => {
    const alle = [...formulare.current.values()];
    formulare.current.clear();
    for (const zuruecksetzen of alle) zuruecksetzen();
  }, []);

  const pruefen = useCallback(async () => {
    if (formulare.current.size === 0) return true;
    if (!(await fragen())) return false;
    verwerfen();
    return true;
  }, [fragen, verwerfen]);

  const wert = useMemo<Ungespeichert>(
    () => ({
      anmelden: (id, zuruecksetzen) => void formulare.current.set(id, zuruecksetzen),
      abmelden: (id) => void formulare.current.delete(id),
      pruefen,
      verwerfen,
    }),
    [pruefen, verwerfen],
  );

  // Wechsel der Adresse innerhalb der Plattform, auch über „Zurück“ im Browser
  const sperre = useBlocker(
    ({ currentLocation: von, nextLocation: nach }) => formulare.current.size > 0 && `${von.pathname}${von.search}` !== `${nach.pathname}${nach.search}`,
  );
  const fragt = useRef(false);
  useEffect(() => {
    if (sperre.state !== 'blocked' || fragt.current) return;
    fragt.current = true;
    void pruefen().then((weiter) => {
      fragt.current = false;
      if (weiter) sperre.proceed();
      else sperre.reset();
    });
  }, [sperre, pruefen]);

  // Tab schließen, neu laden, fremde Adresse: Hier zeigt der Browser seinen eigenen Hinweis.
  useEffect(() => {
    const warnen = (e: BeforeUnloadEvent) => {
      if (formulare.current.size > 0) e.preventDefault();
    };
    window.addEventListener('beforeunload', warnen);
    return () => window.removeEventListener('beforeunload', warnen);
  }, []);

  return <UngespeichertKontext.Provider value={wert}>{children}</UngespeichertKontext.Provider>;
}
