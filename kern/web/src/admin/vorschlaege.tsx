import { useState } from 'react';
import type { Profil } from '@kern/vertrag';
import { api, datumText, Fehlermeldung, Knopf, Laden, Reihe, Tabelle, useDaten, useMeldung } from '../ui';
import { useProfilSetzen } from '../ui/kontext';
import { MODULE } from '../module';

interface Vorschlag {
  id: string;
  modulId: string;
  feld: string;
  wert: unknown;
  begruendung: string | null;
  erstelltAm: string;
}

/** Änderungen am Profil, die Module vorschlagen. Übernommen wird erst nach Bestätigung. */
export function Vorschlaege() {
  const { daten, laedt, fehler, neuLaden } = useDaten<Vorschlag[]>('/profil/vorschlaege');
  const setProfil = useProfilSetzen();
  const melden = useMeldung();
  const [aktiv, setAktiv] = useState<string | null>(null);

  if (laedt && !daten) return <Laden />;
  if (fehler) return <Fehlermeldung fehler={fehler} erneut={neuLaden} />;

  async function handeln(v: Vorschlag, uebernehmen: boolean) {
    setAktiv(v.id);
    try {
      if (uebernehmen) {
        setProfil(await api.post<Profil>(`/profil/vorschlaege/${v.id}/uebernehmen`));
        melden('Ins Profil übernommen');
      } else {
        await api.post(`/profil/vorschlaege/${v.id}/verwerfen`);
        melden('Verworfen');
      }
      await neuLaden();
    } catch (e) {
      melden(e instanceof Error ? e.message : String(e), 'fehler');
    } finally {
      setAktiv(null);
    }
  }

  return (
    <Tabelle
      zeilen={daten ?? []}
      schluessel={(v) => v.id}
      leer={{ titel: 'Keine offenen Vorschläge', text: 'Schlägt ein Modul eine Änderung am Profil vor, erscheint sie hier zur Bestätigung.', icon: 'haken' }}
      spalten={[
        { titel: 'Von', wert: (v) => MODULE.find((m) => m.manifest.id === v.modulId)?.manifest.name ?? v.modulId },
        { titel: 'Feld', wert: (v) => v.feld },
        { titel: 'Neuer Wert', wert: (v) => (typeof v.wert === 'string' ? v.wert : JSON.stringify(v.wert)) },
        { titel: 'Begründung', wert: (v) => v.begruendung ?? '–' },
        { titel: 'Seit', wert: (v) => datumText(v.erstelltAm) },
        {
          titel: '',
          wert: (v) => (
            <Reihe>
              <Knopf klein art="primaer" laedt={aktiv === v.id} onClick={() => void handeln(v, true)}>
                Übernehmen
              </Knopf>
              <Knopf klein onClick={() => void handeln(v, false)} deaktiviert={aktiv === v.id}>
                Verwerfen
              </Knopf>
            </Reihe>
          ),
        },
      ]}
    />
  );
}
