import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon, type IconName } from './icons';
import { Knopf } from './knopf';

type Abstand = 'klein' | 'mittel' | 'gross';
export type Ton = 'neutral' | 'gut' | 'warnung' | 'fehler';

/** Untereinander anordnen. */
export function Stapel({ abstand = 'mittel', children }: { abstand?: Abstand; children: ReactNode }) {
  return <div className={`k-stapel k-abstand-${abstand}`}>{children}</div>;
}

/** Nebeneinander anordnen, bricht bei Bedarf um. `verteilt`: links und rechts außen. */
export function Reihe({ abstand = 'klein', verteilt, children }: { abstand?: Abstand; verteilt?: boolean; children: ReactNode }) {
  return (
    <div className={`k-reihe k-abstand-${abstand}`} style={verteilt ? { justifyContent: 'space-between' } : undefined}>
      {children}
    </div>
  );
}

/** Raster mit Spalten, die sich der Breite anpassen. `spalte`: Mindestbreite einer Spalte in px. */
export function Raster({ spalte = 260, abstand = 'mittel', children }: { spalte?: number; abstand?: Abstand; children: ReactNode }) {
  return (
    <div className={`k-raster k-abstand-${abstand}`} style={{ ['--spalte' as string]: `${spalte}px` }}>
      {children}
    </div>
  );
}

/** Abgegrenzter Bereich. Mit `zu` wird die ganze Karte ein Link. */
export function Karte({ titel, icon, zu, children }: { titel?: string; icon?: IconName | string; zu?: string; children?: ReactNode }) {
  const inhalt = (
    <>
      {titel ? (
        <h3 className="k-karte-titel">
          {icon ? <Icon name={icon} /> : null}
          {titel}
        </h3>
      ) : null}
      {children}
    </>
  );
  return zu ? (
    <Link to={zu} className="k-karte k-karte-link">
      {inhalt}
    </Link>
  ) : (
    <section className="k-karte">{inhalt}</section>
  );
}

export function Ueberschrift({ ebene = 2, children }: { ebene?: 1 | 2 | 3; children: ReactNode }) {
  const Tag = (`h${ebene}` as 'h1' | 'h2' | 'h3');
  return <Tag className={`k-ueberschrift-${ebene}`}>{children}</Tag>;
}

export function Text({ leise, klein, children }: { leise?: boolean; klein?: boolean; children: ReactNode }) {
  return <p className={['k-text', leise && 'k-text-leise', klein && 'k-text-klein'].filter(Boolean).join(' ')}>{children}</p>;
}

/** Zustand eines Eintrags, z. B. offen, erledigt. */
export function Statusmarke({ ton = 'neutral', children }: { ton?: Ton; children: ReactNode }) {
  return <span className={`k-marke k-marke-${ton}`}>{children}</span>;
}

/** Infokasten. */
export function Hinweis({ ton = 'neutral', titel, children }: { ton?: Ton; titel?: string; children?: ReactNode }) {
  const symbol: IconName = ton === 'gut' ? 'haken' : ton === 'neutral' ? 'info' : 'warnung';
  return (
    <div className={`k-hinweis k-ton-${ton}`} role={ton === 'fehler' ? 'alert' : undefined}>
      <Icon name={symbol} />
      <div>
        {titel ? <p className="k-hinweis-titel">{titel}</p> : null}
        {children}
      </div>
    </div>
  );
}

/** Ladezustand. Immer zeigen, während Daten kommen, nie eine leere Seite. */
export function Laden({ text = 'Wird geladen …' }: { text?: string }) {
  return (
    <div className="k-laden" role="status">
      <span className="k-kreisel" />
      {text}
    </div>
  );
}

/** Fehler mit Erklärung in Alltagssprache und, wenn möglich, „Erneut versuchen“. */
export function Fehlermeldung({ fehler, erneut }: { fehler: string; erneut?: () => void }) {
  return (
    <Hinweis ton="fehler" titel="Das hat nicht geklappt">
      <p>{fehler}</p>
      {erneut ? (
        <p style={{ marginTop: 8 }}>
          <Knopf klein onClick={erneut}>
            Erneut versuchen
          </Knopf>
        </p>
      ) : null}
    </Hinweis>
  );
}

/** Was zu sehen ist, wenn es noch nichts gibt: Erklärung und nächster Schritt. */
export function Leerzustand({ titel, text, icon = 'ordner', aktion }: { titel: string; text: string; icon?: IconName | string; aktion?: ReactNode }) {
  return (
    <div className="k-leer">
      <span className="k-leer-symbol">
        <Icon name={icon} groesse={32} />
      </span>
      <p className="k-leer-titel">{titel}</p>
      <p>{text}</p>
      {aktion ? <div style={{ marginTop: 8 }}>{aktion}</div> : null}
    </div>
  );
}
