import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Profil, Sitzung } from '@kern/vertrag';
import { api } from './daten';

// ---------- Sitzung ----------

interface SitzungWert {
  sitzung: Sitzung;
  neuLaden: () => Promise<void>;
  abmelden: () => Promise<void>;
}

const SitzungKontext = createContext<SitzungWert | null>(null);

export function SitzungProvider({ wert, children }: { wert: SitzungWert; children: ReactNode }) {
  return <SitzungKontext.Provider value={wert}>{children}</SitzungKontext.Provider>;
}

/** Die angemeldete Person: id, email, name, rolle und die Module, die sie benutzen darf. */
/**
 * Kann die angemeldete Person eine Schnittstelle eines anderen Moduls nutzen?
 *   const aufgabenDa = useSchnittstelle('aufgabe.anlegen');
 * Ist sie nicht da (Modul fehlt oder kein Zugang), den Teil ausblenden.
 */
export function useSchnittstelle(name: string): boolean {
  return useSitzung().schnittstellen?.includes(name) ?? false;
}

export function useSitzung(): Sitzung {
  const wert = useContext(SitzungKontext);
  if (!wert) throw new Error('useSitzung() nur innerhalb der angemeldeten Plattform verwenden.');
  return wert.sitzung;
}

export function useSitzungSteuerung() {
  const wert = useContext(SitzungKontext);
  if (!wert) throw new Error('useSitzungSteuerung() nur innerhalb der angemeldeten Plattform verwenden.');
  return wert;
}

// ---------- Profil ----------

interface ProfilWert {
  profil: Profil;
  setProfil: (profil: Profil) => void;
}

const ProfilKontext = createContext<ProfilWert | null>(null);

export function ProfilProvider({ profil: start, children }: { profil: Profil; children: ReactNode }) {
  const [profil, setProfil] = useState(start);
  useEffect(() => farbenSetzen(profil), [profil]);
  return <ProfilKontext.Provider value={{ profil, setProfil }}>{children}</ProfilKontext.Provider>;
}

/** Das Unternehmensprofil. Module lesen Unternehmensdaten nur hierüber und speichern keine Kopien. */
export function useProfil(): Profil {
  const wert = useContext(ProfilKontext);
  if (!wert) throw new Error('useProfil() nur innerhalb der angemeldeten Plattform verwenden.');
  return wert.profil;
}

export function useProfilSetzen() {
  const wert = useContext(ProfilKontext);
  if (!wert) throw new Error('useProfilSetzen() nur innerhalb der angemeldeten Plattform verwenden.');
  return wert.setProfil;
}

/** Setzt Farben und Schrift aus dem Profil als CSS-Variablen. */
export function farbenSetzen(profil: { erscheinungsbild: Profil['erscheinungsbild'] }) {
  const stil = document.documentElement.style;
  const { primaerfarbe, aktionsfarbe, akzentfarbe, schrift } = profil.erscheinungsbild;
  // --marke: Markenfarbe für Flächen und Akzente. --primaer: lesbare Farbe für Knöpfe, Links, Text.
  const aktion = aktionsfarbe ?? primaerfarbe;
  if (primaerfarbe) {
    stil.setProperty('--marke', primaerfarbe);
    stil.setProperty('--marke-text', textFarbe(primaerfarbe));
  } else {
    stil.removeProperty('--marke');
    stil.removeProperty('--marke-text');
  }
  if (aktion) {
    stil.setProperty('--primaer', aktion);
    stil.setProperty('--primaer-text', textFarbe(aktion));
  } else {
    stil.removeProperty('--primaer');
    stil.removeProperty('--primaer-text');
  }
  if (akzentfarbe) stil.setProperty('--akzent', akzentfarbe);
  else stil.removeProperty('--akzent');
  // Nur Schriften, die auf den Rechnern vorhanden oder selbst eingebunden sind. Keine Schriften von fremden Servern.
  if (schrift) stil.setProperty('--schrift', `'${schrift.replace(/'/g, '')}', system-ui, sans-serif`);
  else stil.removeProperty('--schrift');
}

/** Weiß oder Schwarz, je nachdem, was auf der Farbe besser lesbar ist. */
function textFarbe(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const helligkeit = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return helligkeit > 0.4 ? '#111111' : '#ffffff';
}

// ---------- Einstellungen eines Moduls ----------

/**
 * Einstellungen eines Moduls (gepflegt im Admin-Reiter):
 *   const { einstellungen, speichern } = useModulEinstellungen('aufgaben', { erinnerung: true });
 */
export function useModulEinstellungen<T extends object>(modulId: string, standard: T) {
  const [einstellungen, setEinstellungen] = useState<T>(standard);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState<string | null>(null);

  useEffect(() => {
    let aktiv = true;
    api
      .get<Partial<T>>(`/einstellungen/modul/${modulId}`)
      .then((werte) => aktiv && setEinstellungen({ ...standard, ...werte }))
      .catch((e: Error) => aktiv && setFehler(e.message))
      .finally(() => aktiv && setLaedt(false));
    return () => {
      aktiv = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modulId]);

  const speichern = useCallback(
    async (werte: T) => {
      await api.put(`/einstellungen/modul/${modulId}`, werte);
      setEinstellungen(werte);
    },
    [modulId],
  );

  return { einstellungen, setEinstellungen, speichern, laedt, fehler };
}
