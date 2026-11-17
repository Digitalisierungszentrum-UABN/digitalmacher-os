import type { Modul, Rolle } from '@kern/vertrag';
import { datumText, Fehlermeldung, Knopf, Laden, Leerzustand, Reihe, Stapel, Statusmarke, Tabelle, Text, useDaten } from '../ui';
import { verbindungen } from './verbindungen';

interface ModulZeile {
  modul: Modul;
  rollen: Rolle[];
  personen: number;
  gesperrtAm: string | null;
  historie: string[];
}

interface UebersichtDaten {
  module: ModulZeile[];
  aktivePersonen: number;
}

const ROLLENNAMEN: Record<Rolle, string> = { team: 'Team', leitung: 'Leitung', admin: 'Admin' };

/** „17. November 2026: Export ergänzt“ → { datum, text } */
function eintrag(zeile: string) {
  const t = zeile.match(/^(\d{1,2}\.\s*\S+\s+\d{4}):\s*(.*)$/);
  return t ? { datum: t[1], text: t[2] } : { datum: '', text: zeile };
}

/**
 * Admin → Module → Übersicht: welche Module es gibt, ob sie fertig (gesperrt) oder in Arbeit sind,
 * wer sie benutzen darf, wie sie verbunden sind und was zuletzt geändert wurde.
 * Nur Anzeige. Gesperrt wird im Repo mit Claude (npm run modul:sperren), Rechte unter „Freigaben“.
 */
export function ModulUebersicht({ zuFreigaben }: { zuFreigaben: () => void }) {
  const { daten, laedt, fehler, neuLaden } = useDaten<UebersichtDaten>('/admin/module');

  if (laedt && !daten) return <Laden />;
  if (fehler) return <Fehlermeldung fehler={fehler} erneut={neuLaden} />;
  if (!daten) return null;
  if (daten.module.length === 0) {
    return <Leerzustand icon="paket" titel="Noch keine Module" text="Neue Module baust du mit Claude (/neues-modul). Sie erscheinen hier nach dem Ausrollen." />;
  }

  const alle = daten.module.map((z) => z.modul);
  const gesperrt = daten.module.filter((z) => z.gesperrtAm).length;

  return (
    <Stapel>
      <Text leise>
        {daten.module.length} Module, davon {gesperrt} fertig und gesperrt. „Gesperrt“ heißt: Das Modul ist abgeschlossen und wird nicht nebenbei geändert.
        Sperren und Entsperren geht über Claude (/modul-entsperren), wer ein Modul benutzen darf, legst du unter „Freigaben“ fest.
      </Text>
      <Tabelle
        zeilen={daten.module}
        schluessel={(z) => z.modul.id}
        suche={(z) => `${z.modul.name} ${z.modul.beschreibung}`}
        leer={{ titel: 'Noch keine Module', text: 'Neue Module baust du mit Claude (/neues-modul).', icon: 'paket' }}
        spalten={[
          {
            titel: 'Modul',
            wert: (z) => (
              <Stapel abstand="klein">
                <strong>{z.modul.name}</strong>
                <Text klein leise>
                  {z.modul.beschreibung}
                </Text>
              </Stapel>
            ),
            sortieren: (z) => z.modul.name,
          },
          {
            titel: 'Stand',
            wert: (z) =>
              z.gesperrtAm ? <Statusmarke ton="gut">gesperrt seit {datumText(z.gesperrtAm)}</Statusmarke> : <Statusmarke ton="warnung">in Arbeit</Statusmarke>,
            sortieren: (z) => z.gesperrtAm ?? '',
          },
          {
            titel: 'Zugriff',
            wert: (z) => (
              <Stapel abstand="klein">
                <span>{z.rollen.length ? z.rollen.map((r) => ROLLENNAMEN[r]).join(', ') : 'keine Rolle'}</span>
                <Text klein leise>
                  {z.personen} von {daten.aktivePersonen} Personen
                </Text>
              </Stapel>
            ),
            sortieren: (z) => z.personen,
          },
          {
            titel: 'Verbindungen',
            wert: (z) => {
              const liste = verbindungen(z.modul, alle);
              return (
                <Text klein leise>
                  {liste.length ? liste.join(' · ') : 'keine'}
                </Text>
              );
            },
          },
          {
            titel: 'Zuletzt geändert',
            wert: (z) => {
              if (!z.historie.length) return <Text klein leise>–</Text>;
              const e = eintrag(z.historie[0]);
              return (
                <Stapel abstand="klein">
                  {e.datum ? <span>{e.datum}</span> : null}
                  <Text klein leise>
                    {e.text}
                  </Text>
                </Stapel>
              );
            },
          },
        ]}
      />
      <Reihe>
        <Knopf art="sekundaer" icon="personen" onClick={zuFreigaben}>
          Zugriff ändern
        </Knopf>
      </Reihe>
    </Stapel>
  );
}
