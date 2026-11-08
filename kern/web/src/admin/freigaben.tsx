import type { Modul, Rolle } from '@kern/vertrag';
import { api, Fehlermeldung, Knopf, Laden, Leerzustand, Stapel, Tabelle, Text, useDaten, useMeldung } from '../ui';

interface FreigabenDaten {
  module: Modul[];
  nutzende: { id: string; email: string; name: string | null; rolle: Rolle; ausnahmen: Record<string, boolean> }[];
}

/**
 * Wer darf welches Modul benutzen? Rolle = Voreinstellung (aus dem Manifest), Person = Ausnahme.
 * Ein Klick wechselt: Voreinstellung → erlaubt → gesperrt → Voreinstellung.
 */
export function Freigaben() {
  const { daten, setDaten, laedt, fehler, neuLaden } = useDaten<FreigabenDaten>('/freigaben');
  const melden = useMeldung();

  if (laedt && !daten) return <Laden />;
  if (fehler) return <Fehlermeldung fehler={fehler} erneut={neuLaden} />;
  if (!daten) return null;
  if (daten.module.length === 0) {
    return <Leerzustand icon="paket" titel="Noch keine Module" text="Sobald es Module gibt, legst du hier fest, wer sie benutzen darf." />;
  }

  async function wechseln(nutzerId: string, modul: Modul, aktuell: boolean | undefined) {
    const naechstes = aktuell === undefined ? true : aktuell ? false : null;
    try {
      await api.put('/freigaben', { nutzerId, modulId: modul.id, erlaubt: naechstes });
      setDaten((d) =>
        d && {
          ...d,
          nutzende: d.nutzende.map((n) => {
            if (n.id !== nutzerId) return n;
            const ausnahmen = { ...n.ausnahmen };
            if (naechstes === null) delete ausnahmen[modul.id];
            else ausnahmen[modul.id] = naechstes;
            return { ...n, ausnahmen };
          }),
        },
      );
    } catch (e) {
      melden(e instanceof Error ? e.message : String(e), 'fehler');
    }
  }

  return (
    <Stapel>
      <Text leise>
        Die Rolle legt fest, wer ein Modul benutzen darf. Für einzelne Personen kannst du Ausnahmen setzen. „Rolle“ heißt: Es gilt die Voreinstellung des
        Moduls.
      </Text>
      <Tabelle
        zeilen={daten.nutzende}
        schluessel={(n) => n.id}
        suche={(n) => `${n.name ?? ''} ${n.email}`}
        leer={{ titel: 'Noch niemand eingetragen', text: 'Lade zuerst Personen unter „Team“ ein.', icon: 'personen' }}
        spalten={[
          { titel: 'Person', wert: (n) => n.name || n.email, sortieren: (n) => n.name || n.email },
          ...daten.module.map((m) => ({
            titel: m.name,
            wert: (n: FreigabenDaten['nutzende'][number]) => {
              const ausnahme = n.ausnahmen[m.id];
              const perRolle = m.standardRollen.includes(n.rolle);
              const text = ausnahme === undefined ? (perRolle ? 'Rolle: ja' : 'Rolle: nein') : ausnahme ? 'erlaubt' : 'gesperrt';
              return (
                <Knopf klein art={ausnahme === undefined ? 'leise' : 'sekundaer'} icon={(ausnahme ?? perRolle) ? 'haken' : 'x'} onClick={() => void wechseln(n.id, m, ausnahme)}>
                  {text}
                </Knopf>
              );
            },
          })),
        ]}
      />
    </Stapel>
  );
}
