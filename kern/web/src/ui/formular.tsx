import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Fehlermeldung } from './grundlagen';
import { Icon } from './icons';
import { Knopf } from './knopf';
import { useMeldung } from './dialog';
import { useUngespeichert } from './ungespeichert';

/**
 * Formular mit Speichern unten rechts und Abbrechen links daneben. Die Leiste mit den Knöpfen bleibt beim
 * Scrollen am unteren Rand sichtbar, Strg+S speichert auch. Kurze Felder stehen auf breiten Bildschirmen
 * nebeneinander.
 *
 * `onSpeichern` darf einen Fehler werfen; die Meldung erscheint dann über den Knöpfen. Gibt es `false` zurück,
 * wurde bewusst nicht gespeichert (z. B. Rückfrage verneint).
 * Nach Erfolg erscheint kurz „Gespeichert“ (abschaltbar mit `meldung={false}`).
 *
 * Verlässt jemand die Seite mit ungespeicherten Änderungen, fragt die Plattform nach. Nur für Formulare, bei
 * denen nichts verloren geht (Anmeldung), abschaltbar mit `warnen={false}`.
 */
export function Formular({
  onSpeichern,
  onAbbrechen,
  speichernText = 'Speichern',
  meldung = 'Gespeichert',
  deaktiviert,
  warnen = true,
  children,
}: {
  onSpeichern: () => Promise<unknown> | unknown;
  onAbbrechen?: () => void;
  speichernText?: string;
  meldung?: string | false;
  deaktiviert?: boolean;
  warnen?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const formular = useRef<HTMLFormElement>(null);
  const ungespeichert = useUngespeichert();
  const [geaendert, setGeaendert] = useState(false);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const melden = useMeldung();

  useEffect(() => () => ungespeichert.abmelden(id), [ungespeichert, id]);

  function aenderungMerken() {
    if (!warnen) return;
    ungespeichert.anmelden(id, () => setGeaendert(false));
    setGeaendert(true);
  }

  async function absenden(e: FormEvent) {
    e.preventDefault();
    setLaedt(true);
    setFehler(null);
    // Vor dem Speichern abmelden: onSpeichern darf danach selbst weiterleiten, ohne dass nachgefragt wird.
    ungespeichert.abmelden(id);
    try {
      if ((await onSpeichern()) === false) {
        if (geaendert) aenderungMerken();
        return;
      }
      setGeaendert(false);
      if (meldung) melden(meldung);
    } catch (f) {
      if (geaendert) aenderungMerken();
      setFehler(f instanceof Error ? f.message : String(f));
    } finally {
      setLaedt(false);
    }
  }

  async function abbrechen() {
    if (await ungespeichert.pruefen()) onAbbrechen?.();
  }

  return (
    <form
      ref={formular}
      className="k-formular"
      onSubmit={absenden}
      onChange={aenderungMerken}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          if (!laedt && !deaktiviert) formular.current?.requestSubmit();
        }
      }}
      noValidate
    >
      <div className="k-formular-felder">{children}</div>
      <div className="k-formular-fuss">
        {fehler ? <Fehlermeldung fehler={fehler} /> : null}
        <div className="k-formular-aktionen">
          {geaendert ? <span className="k-formular-stand">Noch nicht gespeichert</span> : null}
          {onAbbrechen ? <Knopf onClick={() => void abbrechen()}>Abbrechen</Knopf> : null}
          <Knopf art="primaer" typ="submit" laedt={laedt} deaktiviert={deaktiviert}>
            {speichernText}
          </Knopf>
        </div>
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
