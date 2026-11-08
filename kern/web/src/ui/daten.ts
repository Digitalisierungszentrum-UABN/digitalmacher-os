import { useCallback, useEffect, useRef, useState } from 'react';

/** Fehler der API mit einer Meldung in Alltagssprache. */
export class ApiFehler extends Error {
  constructor(
    readonly status: number,
    meldung: string,
  ) {
    super(meldung);
  }
}

const ABGEMELDET = 'kern:abgemeldet';

/** Wird ausgelöst, wenn die Sitzung abgelaufen ist; die Shell leitet dann zur Anmeldung. */
export function beiAbmeldung(handler: () => void): () => void {
  window.addEventListener(ABGEMELDET, handler);
  return () => window.removeEventListener(ABGEMELDET, handler);
}

async function anfrage<T>(methode: string, pfad: string, daten?: unknown): Promise<T> {
  const istDatei = daten instanceof FormData;
  let antwort: Response;
  try {
    antwort = await fetch(`/api${pfad.startsWith('/') ? pfad : `/${pfad}`}`, {
      method: methode,
      credentials: 'same-origin',
      headers: daten === undefined || istDatei ? undefined : { 'Content-Type': 'application/json' },
      body: daten === undefined ? undefined : istDatei ? daten : JSON.stringify(daten),
    });
  } catch {
    throw new ApiFehler(0, 'Keine Verbindung zur Plattform. Bitte prüfe deine Internetverbindung.');
  }

  if (antwort.status === 401 && !pfad.startsWith('/anmeldung/')) {
    window.dispatchEvent(new Event(ABGEMELDET));
  }
  const text = await antwort.text();
  const inhalt = text ? safeJson(text) : null;
  if (!antwort.ok) {
    const meldung = (inhalt as { message?: unknown } | null)?.message;
    const textMeldung = Array.isArray(meldung)
      ? meldung.join(' ')
      : typeof meldung === 'string'
        ? meldung
        : antwort.status >= 500
          ? 'Auf dem Server ist ein Fehler aufgetreten. Bitte versuche es gleich noch einmal.'
          : 'Die Anfrage konnte nicht ausgeführt werden.';
    throw new ApiFehler(antwort.status, textMeldung);
  }
  return inhalt as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Zugriff auf die API. Pfade ohne „/api“:
 *   const aufgaben = await api.get<Aufgabe[]>('/module/aufgaben');
 */
export const api = {
  get: <T>(pfad: string) => anfrage<T>('GET', pfad),
  post: <T>(pfad: string, daten?: unknown) => anfrage<T>('POST', pfad, daten ?? {}),
  put: <T>(pfad: string, daten: unknown) => anfrage<T>('PUT', pfad, daten),
  patch: <T>(pfad: string, daten: unknown) => anfrage<T>('PATCH', pfad, daten),
  delete: <T>(pfad: string) => anfrage<T>('DELETE', pfad),
};

/**
 * Lädt Daten und hält Laden, Fehler und Neuladen bereit.
 *   const { daten, laedt, fehler, neuLaden } = useDaten<Aufgabe[]>('/module/aufgaben');
 * Mit `null` als Pfad wird nichts geladen.
 */
export function useDaten<T>(pfad: string | null) {
  const [daten, setDaten] = useState<T | undefined>(undefined);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(pfad !== null);
  const aktuell = useRef(0);

  const neuLaden = useCallback(async () => {
    if (pfad === null) return;
    const nummer = ++aktuell.current;
    setLaedt(true);
    setFehler(null);
    try {
      const ergebnis = await api.get<T>(pfad);
      if (nummer === aktuell.current) setDaten(ergebnis);
    } catch (e) {
      if (nummer === aktuell.current) setFehler(e instanceof Error ? e.message : String(e));
    } finally {
      if (nummer === aktuell.current) setLaedt(false);
    }
  }, [pfad]);

  useEffect(() => {
    void neuLaden();
  }, [neuLaden]);

  return { daten, setDaten, laedt, fehler, neuLaden };
}
