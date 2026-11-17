import type { Modul, Rolle } from '@kern/vertrag';
import { api, Fehlermeldung, Knopf, Laden, Leerzustand, Stapel, Statusmarke, Tabelle, Text, Ueberschrift, useDaten, useMeldung } from '../ui';

interface FreigabenDaten {
  module: Modul[];
  /** Rollen je Modul: Anpassung aus dem Admin, sonst Voreinstellung aus dem Manifest */
  rollen: Record<string, Rolle[]>;
  nutzende: { id: string; email: string; name: string | null; rolle: Rolle; ausnahmen: Record<string, boolean> }[];
}

const ROLLEN: { id: Rolle; titel: string }[] = [
  { id: 'team', titel: 'Team' },
  { id: 'leitung', titel: 'Leitung' },
  { id: 'admin', titel: 'Admin' },
];

const gleicheRollen = (a: Rolle[], b: Rolle[]) => a.length === b.length && a.every((r) => b.includes(r));

/**
 * Wer darf welches Modul benutzen?
 * Oben: Rollen × Module (Voreinstellung aus dem Manifest, hier anpassbar).
 * Unten: Ausnahmen für einzelne Personen. Ein Klick wechselt: Rolle → erlaubt → gesperrt → Rolle.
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

  const name = (id: string) => daten.module.find((m) => m.id === id)?.name ?? id;
  const anbieter = (schnittstelle: string) => daten.module.find((m) => m.bietetAn?.some((s) => typeof s === 'object' && s.name === schnittstelle));
  const melder = (ereignis: string) => daten.module.find((m) => m.meldet?.some((e) => typeof e === 'object' && e.name === ereignis));

  async function rolleWechseln(modul: Modul, rolle: Rolle) {
    const aktuell = daten!.rollen[modul.id] ?? modul.standardRollen;
    const neu = aktuell.includes(rolle) ? aktuell.filter((r) => r !== rolle) : [...aktuell, rolle];
    await rollenSpeichern(modul, gleicheRollen(neu, modul.standardRollen) ? null : neu);
  }

  async function rollenSpeichern(modul: Modul, rollen: Rolle[] | null) {
    try {
      const antwort = await api.put<{ rollen: Record<string, Rolle[]> }>('/freigaben/rollen', { modulId: modul.id, rollen });
      setDaten((d) => d && { ...d, rollen: antwort.rollen });
      melden(rollen === null ? `${modul.name}: Voreinstellung wiederhergestellt` : `${modul.name}: Rollen gespeichert`);
    } catch (e) {
      melden(e instanceof Error ? e.message : String(e), 'fehler');
    }
  }

  async function personWechseln(nutzerId: string, modul: Modul, aktuell: boolean | undefined) {
    const naechstes = aktuell === undefined ? true : aktuell ? false : null;
    try {
      await api.put('/freigaben', { nutzerId, modulId: modul.id, erlaubt: naechstes });
      setDaten(
        (d) =>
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
    <Stapel abstand="gross">
      <Stapel>
        <Ueberschrift ebene={2}>Nach Rolle</Ueberschrift>
        <Text leise>
          Welche Rolle welches Modul benutzen darf. Die Voreinstellung bringt das Modul mit; hier kannst du sie anpassen. Für einzelne Personen setzt du
          unten Ausnahmen.
        </Text>
        <Tabelle
          zeilen={[...daten.module]}
          schluessel={(m) => m.id}
          leer={{ titel: 'Noch keine Module', text: 'Sobald es Module gibt, erscheinen sie hier.', icon: 'paket' }}
          spalten={[
            {
              titel: 'Modul',
              wert: (m) => (
                <Stapel abstand="klein">
                  <span>{m.name}</span>
                  {!gleicheRollen(daten.rollen[m.id] ?? m.standardRollen, m.standardRollen) ? <Statusmarke ton="warnung">angepasst</Statusmarke> : null}
                </Stapel>
              ),
              sortieren: (m) => m.name,
            },
            ...ROLLEN.map((r) => ({
              titel: r.titel,
              wert: (m: Modul) => {
                const erlaubt = (daten.rollen[m.id] ?? m.standardRollen).includes(r.id);
                return (
                  <Knopf klein art={erlaubt ? 'sekundaer' : 'leise'} icon={erlaubt ? 'haken' : 'x'} onClick={() => void rolleWechseln(m, r.id)} beschriftung={`${m.name}, ${r.titel}: ${erlaubt ? 'erlaubt' : 'nicht erlaubt'}`}>
                    {erlaubt ? 'ja' : 'nein'}
                  </Knopf>
                );
              },
            })),
            {
              titel: 'Verbindungen',
              wert: (m: Modul) => {
                const nutzt = (m.nutzt ?? []).map((s) => {
                  const a = anbieter(s);
                  return a ? `nutzt ${a.name} (${s})` : `nutzt ${s}, nicht installiert`;
                });
                const bietet = (m.bietetAn ?? []).filter((s) => typeof s === 'object').map((s) => {
                  const nutzer = daten.module.filter((x) => x.nutzt?.includes(s.name)).map((x) => x.name);
                  return `bietet ${s.name}${nutzer.length ? ` für ${nutzer.join(', ')}` : ''}`;
                });
                const hoert = (m.hoert ?? []).map((e) => {
                  const a = melder(e);
                  return a ? `reagiert auf ${e} aus ${a.name}` : `reagiert auf ${e}, nicht installiert`;
                });
                const meldet = (m.meldet ?? []).filter((e) => typeof e === 'object').map((e) => {
                  const hoerende = daten.module.filter((x) => x.hoert?.includes(e.name)).map((x) => x.name);
                  return `meldet ${e.name}${hoerende.length ? ` an ${hoerende.join(', ')}` : ''}`;
                });
                const alle = [...nutzt, ...bietet, ...hoert, ...meldet];
                return alle.length ? <Text klein leise>{alle.join(' · ')}</Text> : <Text klein leise>keine</Text>;
              },
            },
            {
              titel: '',
              wert: (m: Modul) =>
                gleicheRollen(daten.rollen[m.id] ?? m.standardRollen, m.standardRollen) ? null : (
                  <Knopf klein art="leise" onClick={() => void rollenSpeichern(m, null)}>
                    Voreinstellung
                  </Knopf>
                ),
            },
          ]}
        />
      </Stapel>

      <Stapel>
        <Ueberschrift ebene={2}>Ausnahmen für einzelne Personen</Ueberschrift>
        <Text leise>„Rolle“ heißt: Es gilt die Einstellung oben. Ein Klick wechselt zu „erlaubt“, dann „gesperrt“, dann zurück zu „Rolle“.</Text>
        <Tabelle
          zeilen={daten.nutzende}
          schluessel={(n) => n.id}
          suche={(n) => `${n.name ?? ''} ${n.email}`}
          leer={{ titel: 'Noch niemand eingetragen', text: 'Lade zuerst Personen unter „Team“ ein.', icon: 'personen' }}
          spalten={[
            { titel: 'Person', wert: (n) => n.name || n.email, sortieren: (n) => n.name || n.email },
            ...daten.module.map((m) => ({
              titel: name(m.id),
              wert: (n: FreigabenDaten['nutzende'][number]) => {
                const ausnahme = n.ausnahmen[m.id];
                const perRolle = (daten.rollen[m.id] ?? m.standardRollen).includes(n.rolle);
                const text = ausnahme === undefined ? (perRolle ? 'Rolle: ja' : 'Rolle: nein') : ausnahme ? 'erlaubt' : 'gesperrt';
                return (
                  <Knopf klein art={ausnahme === undefined ? 'leise' : 'sekundaer'} icon={(ausnahme ?? perRolle) ? 'haken' : 'x'} onClick={() => void personWechseln(n.id, m, ausnahme)}>
                    {text}
                  </Knopf>
                );
              },
            })),
          ]}
        />
      </Stapel>
    </Stapel>
  );
}
