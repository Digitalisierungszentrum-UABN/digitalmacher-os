import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Fehlermeldung } from './grundlagen';
import { Icon } from './icons';
import { Knopf } from './knopf';
import { useMeldung } from './dialog';

/**
 * Formular mit Speichern unten rechts und Abbrechen links daneben.
 * `onSpeichern` darf einen Fehler werfen; die Meldung erscheint dann über den Knöpfen.
 * Nach Erfolg erscheint kurz „Gespeichert“ (abschaltbar mit `meldung={false}`).
 */
export function Formular({
  onSpeichern,
  onAbbrechen,
  speichernText = 'Speichern',
  meldung = 'Gespeichert',
  deaktiviert,
  children,
}: {
  onSpeichern: () => Promise<unknown> | unknown;
  onAbbrechen?: () => void;
  speichernText?: string;
  meldung?: string | false;
  deaktiviert?: boolean;
  children: ReactNode;
}) {
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const melden = useMeldung();

  async function absenden(e: FormEvent) {
    e.preventDefault();
    setLaedt(true);
    setFehler(null);
    try {
      await onSpeichern();
      if (meldung) melden(meldung);
    } catch (f) {
      setFehler(f instanceof Error ? f.message : String(f));
    } finally {
      setLaedt(false);
    }
  }

  return (
    <form className="k-formular" onSubmit={absenden} noValidate>
      {children}
      {fehler ? <Fehlermeldung fehler={fehler} /> : null}
      <div className="k-formular-aktionen">
        {onAbbrechen ? <Knopf onClick={onAbbrechen}>Abbrechen</Knopf> : null}
        <Knopf art="primaer" typ="submit" laedt={laedt} deaktiviert={deaktiviert}>
          {speichernText}
        </Knopf>
      </div>
    </form>
  );
}

interface FeldRahmenProps {
  label: string;
  hilfe?: string;
  fehler?: string;
  pflicht?: boolean;
}

function FeldRahmen({ id, label, hilfe, fehler, pflicht, children }: FeldRahmenProps & { id: string; children: ReactNode }) {
  return (
    <div className="k-feld">
      <label className="k-feld-label" htmlFor={id}>
        {label}
        {pflicht ? <span className="k-feld-pflicht" aria-hidden>*</span> : null}
      </label>
      {children}
      {fehler ? (
        <span className="k-feld-fehler" id={`${id}-fehler`}>
          {fehler}
        </span>
      ) : hilfe ? (
        <span className="k-feld-hilfe" id={`${id}-hilfe`}>
          {hilfe}
        </span>
      ) : null}
    </div>
  );
}

function aria(id: string, fehler?: string, hilfe?: string) {
  return {
    'aria-invalid': fehler ? true : undefined,
    'aria-describedby': fehler ? `${id}-fehler` : hilfe ? `${id}-hilfe` : undefined,
  } as const;
}

export function Textfeld({
  wert,
  onAendern,
  typ = 'text',
  platzhalter,
  autoFokus,
  autoVervollstaendigen,
  ...rahmen
}: FeldRahmenProps & {
  wert: string;
  onAendern: (wert: string) => void;
  typ?: 'text' | 'email' | 'tel' | 'url' | 'number' | 'password';
  platzhalter?: string;
  autoFokus?: boolean;
  autoVervollstaendigen?: string;
}) {
  const id = useId();
  return (
    <FeldRahmen id={id} {...rahmen}>
      <input
        id={id}
        className="k-eingabe"
        type={typ}
        value={wert}
        placeholder={platzhalter}
        required={rahmen.pflicht}
        autoFocus={autoFokus}
        autoComplete={autoVervollstaendigen}
        onChange={(e) => onAendern(e.target.value)}
        {...aria(id, rahmen.fehler, rahmen.hilfe)}
      />
    </FeldRahmen>
  );
}

export function Textbereich({ wert, onAendern, zeilen = 4, platzhalter, ...rahmen }: FeldRahmenProps & { wert: string; onAendern: (wert: string) => void; zeilen?: number; platzhalter?: string }) {
  const id = useId();
  return (
    <FeldRahmen id={id} {...rahmen}>
      <textarea
        id={id}
        className="k-eingabe"
        rows={zeilen}
        value={wert}
        placeholder={platzhalter}
        required={rahmen.pflicht}
        onChange={(e) => onAendern(e.target.value)}
        {...aria(id, rahmen.fehler, rahmen.hilfe)}
      />
    </FeldRahmen>
  );
}

export function Auswahl<T extends string>({
  wert,
  onAendern,
  optionen,
  leerText,
  ...rahmen
}: FeldRahmenProps & {
  wert: T | '';
  onAendern: (wert: T) => void;
  optionen: { wert: T; text: string }[];
  /** Eintrag für „nichts gewählt“, z. B. „Bitte wählen“ */
  leerText?: string;
}) {
  const id = useId();
  return (
    <FeldRahmen id={id} {...rahmen}>
      <select id={id} className="k-eingabe" value={wert} required={rahmen.pflicht} onChange={(e) => onAendern(e.target.value as T)} {...aria(id, rahmen.fehler, rahmen.hilfe)}>
        {leerText !== undefined ? <option value="">{leerText}</option> : null}
        {optionen.map((o) => (
          <option key={o.wert} value={o.wert}>
            {o.text}
          </option>
        ))}
      </select>
    </FeldRahmen>
  );
}

/** Datum als Text im Format JJJJ-MM-TT (so liefert es der Browser). Anzeige mit datumText(). */
export function Datum({ wert, onAendern, ...rahmen }: FeldRahmenProps & { wert: string; onAendern: (wert: string) => void }) {
  const id = useId();
  return (
    <FeldRahmen id={id} {...rahmen}>
      <input id={id} className="k-eingabe" type="date" value={wert} required={rahmen.pflicht} onChange={(e) => onAendern(e.target.value)} {...aria(id, rahmen.fehler, rahmen.hilfe)} />
    </FeldRahmen>
  );
}

export function Haken({ wert, onAendern, label, hilfe }: { wert: boolean; onAendern: (wert: boolean) => void; label: string; hilfe?: string }) {
  const id = useId();
  return (
    <div className="k-feld">
      <label className="k-haken" htmlFor={id}>
        <input id={id} type="checkbox" checked={wert} onChange={(e) => onAendern(e.target.checked)} />
        <span>
          {label}
          {hilfe ? <span className="k-feld-hilfe" style={{ display: 'block' }}>{hilfe}</span> : null}
        </span>
      </label>
    </div>
  );
}

/** Datei auswählen. `annehmen` z. B. "image/*,.pdf". */
export function Datei({ onAendern, annehmen, ...rahmen }: FeldRahmenProps & { onAendern: (datei: File | null) => void; annehmen?: string }) {
  const id = useId();
  return (
    <FeldRahmen id={id} {...rahmen}>
      <input id={id} className="k-eingabe" type="file" accept={annehmen} onChange={(e) => onAendern(e.target.files?.[0] ?? null)} {...aria(id, rahmen.fehler, rahmen.hilfe)} />
    </FeldRahmen>
  );
}

/** Suchfeld für Werkzeugleisten. */
export function Suchfeld({ wert, onAendern, platzhalter = 'Suchen …' }: { wert: string; onAendern: (wert: string) => void; platzhalter?: string }) {
  return (
    <div className="k-suche">
      <Icon name="suche" groesse={16} />
      <input className="k-eingabe" type="search" value={wert} placeholder={platzhalter} aria-label={platzhalter} onChange={(e) => onAendern(e.target.value)} />
    </div>
  );
}
