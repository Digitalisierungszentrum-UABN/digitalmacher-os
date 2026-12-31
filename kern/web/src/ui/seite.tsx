import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from './icons';
import { useUngespeichert } from './ungespeichert';

/**
 * Rahmen jeder Seite: Titel, ein Satz Beschreibung, höchstens eine Primäraktion oben rechts.
 */
export function Seite({
  titel,
  beschreibung,
  aktion,
  zurueck,
  children,
}: {
  titel: string;
  beschreibung?: string;
  aktion?: ReactNode;
  /** Link zurück, z. B. { zu: '..', text: 'Alle Aufgaben' } */
  zurueck?: { zu: string; text: string };
  children: ReactNode;
}) {
  useEffect(() => {
    const vorher = document.title;
    document.title = titel;
    return () => {
      document.title = vorher;
    };
  }, [titel]);

  return (
    <div>
      {zurueck ? (
        <Link to={zurueck.zu} className="k-zurueck" relative="path">
          <Icon name="pfeilLinks" groesse={14} />
          {zurueck.text}
        </Link>
      ) : null}
      <header className="k-seite-kopf">
        <div>
          <h1 className="k-seite-titel">{titel}</h1>
          {beschreibung ? <p className="k-seite-beschreibung">{beschreibung}</p> : null}
        </div>
        {aktion ? <div>{aktion}</div> : null}
      </header>
      {children}
    </div>
  );
}

export interface ReiterEintrag {
  id: string;
  titel: string;
  inhalt: ReactNode;
}

/**
 * Unterteilung einer Seite. Ohne `aktiv`/`onWechsel` merkt sich der Baustein den Reiter selbst.
 * Gibt es im offenen Reiter ungespeicherte Änderungen, fragt er vor dem Wechsel nach.
 */
export function Reiter({ eintraege, aktiv, onWechsel }: { eintraege: ReiterEintrag[]; aktiv?: string; onWechsel?: (id: string) => void }) {
  const [eigen, setEigen] = useState(eintraege[0]?.id);
  const gewaehlt = aktiv ?? eigen;
  const anzeige = eintraege.find((e) => e.id === gewaehlt) ?? eintraege[0];
  const ungespeichert = useUngespeichert();
  async function wechseln(id: string) {
    if (id === anzeige?.id || !(await ungespeichert.pruefen())) return;
    if (onWechsel) onWechsel(id);
    else setEigen(id);
  }
  return (
    <div>
      <div className="k-reiter-leiste" role="tablist">
        {eintraege.map((e) => (
          <button
            key={e.id}
            type="button"
            role="tab"
            aria-selected={e.id === anzeige?.id}
            className={`k-reiter${e.id === anzeige?.id ? ' aktiv' : ''}`}
            onClick={() => void wechseln(e.id)}
          >
            {e.titel}
          </button>
        ))}
      </div>
      <div role="tabpanel">{anzeige?.inhalt}</div>
    </div>
  );
}

/** Suche, Filter und Aktionen über einer Liste. `rechts` steht rechtsbündig. */
export function Werkzeugleiste({ children, rechts }: { children?: ReactNode; rechts?: ReactNode }) {
  return (
    <div className="k-werkzeugleiste">
      {children}
      <span className="k-platz" />
      {rechts}
    </div>
  );
}
