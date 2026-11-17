import { useEffect, useState } from 'react';
import { Route, Routes, useNavigate, useParams } from 'react-router';
import {
  api,
  Auswahl,
  Datum,
  datumText,
  Fehlermeldung,
  Formular,
  Hinweis,
  Knopf,
  Laden,
  Reihe,
  Seite,
  Statusmarke,
  Tabelle,
  Textbereich,
  Textfeld,
  useBestaetigung,
  useDaten,
  useMeldung,
  useProfil,
  useSitzung,
} from '@kern/ui';

interface Aufgabe {
  id: string;
  titel: string;
  beschreibung: string | null;
  zustaendigId: string | null;
  faelligAm: string | null;
  erledigtAm: string | null;
  /** Name des Moduls, aus dem die Aufgabe kam, und Link zurück */
  herkunft: string | null;
  herkunftLink: string | null;
}

interface Person {
  id: string;
  name: string | null;
  email: string;
}

const heute = () => new Date().toISOString().slice(0, 10);

export default function Aufgaben() {
  return (
    <Routes>
      <Route index element={<Liste />} />
      <Route path="neu" element={<Bearbeiten />} />
      <Route path=":id" element={<Bearbeiten />} />
    </Routes>
  );
}

function Liste() {
  const { daten, laedt, fehler, neuLaden, setDaten } = useDaten<Aufgabe[]>('/module/aufgaben');
  const team = useDaten<Person[]>('/module/aufgaben/team');
  const navigieren = useNavigate();
  const melden = useMeldung();
  const sie = useProfil().ansprache.form === 'Sie';
  const sitzung = useSitzung();

  const name = (id: string | null) => {
    if (!id) return '–';
    const p = team.daten?.find((t) => t.id === id);
    return p ? p.name || p.email : '–';
  };

  async function umschalten(a: Aufgabe) {
    try {
      const neu = await api.patch<Aufgabe>(`/module/aufgaben/${a.id}`, { erledigt: !a.erledigtAm });
      setDaten((alle) => alle?.map((x) => (x.id === a.id ? neu : x)));
      melden(neu.erledigtAm ? 'Erledigt' : 'Wieder offen');
    } catch (e) {
      melden(e instanceof Error ? e.message : String(e), 'fehler');
    }
  }

  return (
    <Seite
      titel="Aufgaben"
      beschreibung={sie ? 'Verteilen Sie Aufgaben im Team und behalten Sie im Blick, was offen ist.' : 'Verteile Aufgaben im Team und behalte im Blick, was offen ist.'}
      aktion={
        <Knopf art="primaer" icon="plus" zu="/aufgaben/neu">
          Neue Aufgabe
        </Knopf>
      }
    >
      {laedt && !daten ? <Laden /> : null}
      {fehler ? <Fehlermeldung fehler={fehler} erneut={neuLaden} /> : null}
      {daten ? (
        <Tabelle
          zeilen={daten}
          schluessel={(a) => a.id}
          suche={(a) => `${a.titel} ${a.beschreibung ?? ''} ${name(a.zustaendigId)}`}
          onZeileKlick={(a) => navigieren(`/aufgaben/${a.id}`)}
          leer={{
            titel: 'Noch keine Aufgaben',
            text: sie ? 'Legen Sie die erste Aufgabe an und verteilen Sie sie im Team.' : 'Lege die erste Aufgabe an und verteile sie im Team.',
            icon: 'liste',
            aktion: (
              <Knopf art="primaer" icon="plus" zu="/aufgaben/neu">
                Neue Aufgabe
              </Knopf>
            ),
          }}
          spalten={[
            {
              titel: 'Aufgabe',
              wert: (a) => (a.herkunft ? <Reihe abstand="klein">{a.titel}<Statusmarke>aus {a.herkunft}</Statusmarke></Reihe> : a.titel),
              sortieren: (a) => a.titel,
            },
            {
              titel: 'Zuständig',
              wert: (a) => (a.zustaendigId === sitzung.id ? <Statusmarke>ich</Statusmarke> : name(a.zustaendigId)),
              sortieren: (a) => name(a.zustaendigId),
            },
            {
              titel: 'Fällig',
              wert: (a) =>
                a.faelligAm && !a.erledigtAm && a.faelligAm.slice(0, 10) < heute() ? (
                  <Statusmarke ton="fehler">{datumText(a.faelligAm)}</Statusmarke>
                ) : (
                  datumText(a.faelligAm)
                ),
              sortieren: (a) => a.faelligAm ?? '9999',
            },
            {
              titel: 'Stand',
              wert: (a) => (a.erledigtAm ? <Statusmarke ton="gut">erledigt</Statusmarke> : <Statusmarke>offen</Statusmarke>),
              sortieren: (a) => (a.erledigtAm ? 1 : 0),
            },
            {
              titel: '',
              wert: (a) => (
                <Knopf klein art="leise" icon={a.erledigtAm ? 'pfeilLinks' : 'haken'} onClick={() => void umschalten(a)}>
                  {a.erledigtAm ? 'Wieder öffnen' : 'Erledigt'}
                </Knopf>
              ),
            },
          ]}
        />
      ) : null}
    </Seite>
  );
}

function Bearbeiten() {
  const { id } = useParams();
  const neu = !id;
  const vorhanden = useDaten<Aufgabe>(neu ? null : `/module/aufgaben/${id}`);
  const team = useDaten<Person[]>('/module/aufgaben/team');
  const navigieren = useNavigate();
  const bestaetigen = useBestaetigung();
  const melden = useMeldung();

  const [titel, setTitel] = useState('');
  const [beschreibung, setBeschreibung] = useState('');
  const [zustaendigId, setZustaendigId] = useState('');
  const [faelligAm, setFaelligAm] = useState('');
  const [titelFehler, setTitelFehler] = useState<string | undefined>();

  useEffect(() => {
    const a = vorhanden.daten;
    if (!a) return;
    setTitel(a.titel);
    setBeschreibung(a.beschreibung ?? '');
    setZustaendigId(a.zustaendigId ?? '');
    setFaelligAm(a.faelligAm?.slice(0, 10) ?? '');
  }, [vorhanden.daten]);

  if (!neu && vorhanden.laedt && !vorhanden.daten) return <Laden />;
  if (vorhanden.fehler) return <Fehlermeldung fehler={vorhanden.fehler} erneut={vorhanden.neuLaden} />;

  async function loeschen() {
    const ja = await bestaetigen({ titel: 'Aufgabe löschen?', text: `„${titel}“ wird endgültig gelöscht.`, bestaetigen: 'Löschen', gefahr: true });
    if (!ja) return;
    await api.delete(`/module/aufgaben/${id}`);
    melden('Gelöscht');
    navigieren('/aufgaben');
  }

  return (
    <Seite
      titel={neu ? 'Neue Aufgabe' : titel || 'Aufgabe'}
      zurueck={{ zu: '/aufgaben', text: 'Alle Aufgaben' }}
      aktion={
        neu ? undefined : (
          <Reihe>
            <Knopf art="gefahr" icon="muell" onClick={() => void loeschen()}>
              Löschen
            </Knopf>
          </Reihe>
        )
      }
    >
      <Formular
        onAbbrechen={() => navigieren('/aufgaben')}
        onSpeichern={async () => {
          if (!titel.trim()) {
            setTitelFehler('Bitte einen Titel eingeben.');
            throw new Error('Der Titel fehlt.');
          }
          setTitelFehler(undefined);
          const daten = { titel, beschreibung, zustaendigId: zustaendigId || null, faelligAm: faelligAm || null };
          if (neu) await api.post('/module/aufgaben', daten);
          else await api.patch(`/module/aufgaben/${id}`, daten);
          navigieren('/aufgaben');
        }}
      >
        {vorhanden.daten?.herkunft ? (
          <Hinweis titel={`Angelegt aus dem Modul ${vorhanden.daten.herkunft}`}>
            {vorhanden.daten.herkunftLink ? (
              <Knopf art="sekundaer" zu={vorhanden.daten.herkunftLink} icon="pfeilRechts">
                Zur Quelle
              </Knopf>
            ) : null}
          </Hinweis>
        ) : null}
        <Textfeld label="Titel" pflicht wert={titel} onAendern={setTitel} fehler={titelFehler} autoFokus={neu} />
        <Textbereich label="Beschreibung" wert={beschreibung} onAendern={setBeschreibung} />
        <Auswahl
          label="Zuständig"
          wert={zustaendigId}
          onAendern={setZustaendigId}
          leerText="Noch niemand"
          optionen={(team.daten ?? []).map((p) => ({ wert: p.id, text: p.name || p.email }))}
        />
        <Datum label="Fällig am" wert={faelligAm} onAendern={setFaelligAm} />
      </Formular>
    </Seite>
  );
}
