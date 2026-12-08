import { useEffect, useState, type ReactNode } from 'react';
import { Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router';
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
  Reiter,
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
  type Spalte,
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

/** Ansichten der Liste als Reiter (docs/ui-regeln.md, „Aufbau eines Moduls“). Steht in der Adresse: ?ansicht=… */
const ANSICHTEN = ['offen', 'meine', 'erledigt'] as const;
type Ansicht = (typeof ANSICHTEN)[number];

function Liste() {
  const { daten, laedt, fehler, neuLaden, setDaten } = useDaten<Aufgabe[]>('/module/aufgaben');
  const team = useDaten<Person[]>('/module/aufgaben/team');
  const navigieren = useNavigate();
  const melden = useMeldung();
  const sie = useProfil().ansprache.form === 'Sie';
  const sitzung = useSitzung();
  const [adresse, setAdresse] = useSearchParams();
  const ansicht: Ansicht = ANSICHTEN.find((a) => a === adresse.get('ansicht')) ?? 'offen';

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

  const neueAufgabe = (
    <Knopf art="primaer" icon="plus" zu="/aufgaben/neu">
      Neue Aufgabe
    </Knopf>
  );

  const spalten: Spalte<Aufgabe>[] = [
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
      titel: ansicht === 'erledigt' ? 'Erledigt am' : 'Fällig',
      wert: (a) =>
        ansicht === 'erledigt' ? (
          datumText(a.erledigtAm)
        ) : a.faelligAm && a.faelligAm.slice(0, 10) < heute() ? (
          <Statusmarke ton="fehler">{datumText(a.faelligAm)}</Statusmarke>
        ) : (
          datumText(a.faelligAm)
        ),
      sortieren: (a) => (ansicht === 'erledigt' ? (a.erledigtAm ?? '') : (a.faelligAm ?? '9999')),
    },
    {
      titel: '',
      wert: (a) => (
        <Knopf klein art="leise" icon={a.erledigtAm ? 'pfeilLinks' : 'haken'} onClick={() => void umschalten(a)}>
          {a.erledigtAm ? 'Wieder öffnen' : 'Erledigt'}
        </Knopf>
      ),
    },
  ];

  const alle = daten ?? [];
  const offen = alle.filter((a) => !a.erledigtAm);
  const zeilen: Record<Ansicht, Aufgabe[]> = {
    offen,
    meine: offen.filter((a) => a.zustaendigId === sitzung.id),
    erledigt: alle.filter((a) => a.erledigtAm),
  };
  const leer: Record<Ansicht, { titel: string; text: string }> = {
    offen: {
      titel: alle.length ? 'Alles erledigt' : 'Noch keine Aufgaben',
      text: alle.length
        ? 'Es ist gerade nichts offen.'
        : sie
          ? 'Legen Sie die erste Aufgabe an und verteilen Sie sie im Team.'
          : 'Lege die erste Aufgabe an und verteile sie im Team.',
    },
    meine: { titel: 'Nichts für dich offen', text: sie ? 'Ihnen ist gerade keine offene Aufgabe zugeteilt.' : 'Dir ist gerade keine offene Aufgabe zugeteilt.' },
    erledigt: { titel: 'Noch nichts erledigt', text: 'Erledigte Aufgaben erscheinen hier, so lange wie im Admin unter Aufgaben eingestellt.' },
  };

  const liste = (a: Ansicht) => (
    <AufgabenTabelle
      zeilen={zeilen[a]}
      spalten={spalten}
      suche={(x) => `${x.titel} ${x.beschreibung ?? ''} ${name(x.zustaendigId)}`}
      onZeile={(x) => navigieren(`/aufgaben/${x.id}`)}
      leer={{ ...leer[a], icon: 'liste', aktion: a === 'offen' && !alle.length ? neueAufgabe : undefined }}
    />
  );

  return (
    <Seite
      titel="Aufgaben"
      beschreibung={sie ? 'Verteilen Sie Aufgaben im Team und behalten Sie im Blick, was offen ist.' : 'Verteile Aufgaben im Team und behalte im Blick, was offen ist.'}
      aktion={neueAufgabe}
    >
      {laedt && !daten ? <Laden /> : null}
      {fehler ? <Fehlermeldung fehler={fehler} erneut={neuLaden} /> : null}
      {daten ? (
        <Reiter
          aktiv={ansicht}
          onWechsel={(id) => setAdresse(id === 'offen' ? {} : { ansicht: id }, { replace: true })}
          eintraege={[
            { id: 'offen', titel: `Offen (${zeilen.offen.length})`, inhalt: liste('offen') },
            { id: 'meine', titel: `Mir zugeteilt (${zeilen.meine.length})`, inhalt: liste('meine') },
            { id: 'erledigt', titel: 'Erledigt', inhalt: liste('erledigt') },
          ]}
        />
      ) : null}
    </Seite>
  );
}

/** Eine Tabelle je Reiter, gleiche Spalten. */
function AufgabenTabelle({
  zeilen,
  spalten,
  suche,
  onZeile,
  leer,
}: {
  zeilen: Aufgabe[];
  spalten: Spalte<Aufgabe>[];
  suche: (a: Aufgabe) => string;
  onZeile: (a: Aufgabe) => void;
  leer: { titel: string; text: string; icon: string; aktion?: ReactNode };
}) {
  return <Tabelle zeilen={zeilen} schluessel={(a) => a.id} suche={suche} onZeileKlick={onZeile} leer={leer} spalten={spalten} />;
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
