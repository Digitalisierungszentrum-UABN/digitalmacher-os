import { useState } from 'react';
import { Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router';
import {
  api,
  Auswahl,
  Datum,
  datumText,
  Fehlermeldung,
  Formular,
  Hinweis,
  Karte,
  Knopf,
  Laden,
  Reihe,
  Reiter,
  Seite,
  Stapel,
  Statusmarke,
  Tabelle,
  Textbereich,
  Textfeld,
  useBestaetigung,
  useDaten,
  useMeldung,
  useProfil,
  useSitzung,
  useUngespeichert,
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
      {/* /aufgaben, /aufgaben/neu und /aufgaben/<id> zeigen dieselbe Seite: Der Eintrag klappt in der Liste auf. */}
      <Route path=":id?" element={<Liste />} />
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
  const [adresse] = useSearchParams();
  const ungespeichert = useUngespeichert();
  const { id } = useParams();
  const neu = id === 'neu';
  const gewaehlt = neu ? undefined : daten?.find((a) => a.id === id);
  // Ein Link auf eine erledigte Aufgabe öffnet gleich den richtigen Reiter.
  const ansicht: Ansicht = ANSICHTEN.find((a) => a === adresse.get('ansicht')) ?? (gewaehlt?.erledigtAm ? 'erledigt' : 'offen');

  const oeffnen = (ziel: string | null, a: Ansicht = ansicht) => navigieren(`/aufgaben${ziel ? `/${ziel}` : ''}${a === 'offen' ? '' : `?ansicht=${a}`}`);
  function fertig() {
    oeffnen(null);
    void neuLaden();
  }

  const name = (id: string | null) => {
    if (!id) return '–';
    const p = team.daten?.find((t) => t.id === id);
    return p ? p.name || p.email : '–';
  };

  async function umschalten(a: Aufgabe) {
    // Die Zeile wechselt den Reiter: vorher zuklappen, dabei nach Ungespeichertem fragen
    if (a.id === id) {
      if (!(await ungespeichert.pruefen())) return;
      oeffnen(null);
    }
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
    <Tabelle
      zeilen={zeilen[a]}
      schluessel={(x) => x.id}
      spalten={spalten}
      suche={(x) => `${x.titel} ${x.beschreibung ?? ''} ${name(x.zustaendigId)}`}
      leer={{ ...leer[a], icon: 'liste', aktion: a === 'offen' && !alle.length && !neu ? neueAufgabe : undefined }}
      offen={gewaehlt?.id ?? null}
      onOffen={(ziel) => oeffnen(ziel)}
      detail={(x) => <AufgabeFormular aufgabe={x} team={team.daten ?? []} onFertig={fertig} />}
    />
  );

  return (
    <Seite
      titel="Aufgaben"
      beschreibung={sie ? 'Verteilen Sie Aufgaben im Team und behalten Sie im Blick, was offen ist.' : 'Verteile Aufgaben im Team und behalte im Blick, was offen ist.'}
      aktion={neueAufgabe}
    >
      <Stapel>
        {laedt && !daten ? <Laden /> : null}
        {fehler ? <Fehlermeldung fehler={fehler} erneut={neuLaden} /> : null}
        {neu ? (
          <Karte titel="Neue Aufgabe">
            <AufgabeFormular team={team.daten ?? []} onFertig={fertig} />
          </Karte>
        ) : null}
        {daten && id && !neu && !gewaehlt ? (
          <Hinweis ton="warnung" titel="Diese Aufgabe steht nicht mehr in der Liste">
            <p>Sie wurde gelöscht oder ist schon länger erledigt.</p>
          </Hinweis>
        ) : null}
        {daten ? (
          <Reiter
            aktiv={ansicht}
            onWechsel={(a) => oeffnen(null, a as Ansicht)}
            eintraege={[
              { id: 'offen', titel: `Offen (${zeilen.offen.length})`, inhalt: liste('offen') },
              { id: 'meine', titel: `Mir zugeteilt (${zeilen.meine.length})`, inhalt: liste('meine') },
              { id: 'erledigt', titel: 'Erledigt', inhalt: liste('erledigt') },
            ]}
          />
        ) : null}
      </Stapel>
    </Seite>
  );
}

/** Anlegen und Bearbeiten: klappt in der Liste auf bzw. steht beim Anlegen über ihr. */
function AufgabeFormular({ aufgabe, team, onFertig }: { aufgabe?: Aufgabe; team: Person[]; onFertig: () => void }) {
  const bestaetigen = useBestaetigung();
  const melden = useMeldung();
  const ungespeichert = useUngespeichert();
  const [titel, setTitel] = useState(aufgabe?.titel ?? '');
  const [beschreibung, setBeschreibung] = useState(aufgabe?.beschreibung ?? '');
  const [zustaendigId, setZustaendigId] = useState(aufgabe?.zustaendigId ?? '');
  const [faelligAm, setFaelligAm] = useState(aufgabe?.faelligAm?.slice(0, 10) ?? '');
  const [titelFehler, setTitelFehler] = useState<string | undefined>();

  async function loeschen() {
    if (!aufgabe) return;
    const ja = await bestaetigen({ titel: 'Aufgabe löschen?', text: `„${aufgabe.titel}“ wird endgültig gelöscht.`, bestaetigen: 'Löschen', gefahr: true });
    if (!ja) return;
    try {
      await api.delete(`/module/aufgaben/${aufgabe.id}`);
      ungespeichert.verwerfen();
      melden('Gelöscht');
      onFertig();
    } catch (e) {
      melden(e instanceof Error ? e.message : String(e), 'fehler');
    }
  }

  return (
    <Formular
      onAbbrechen={onFertig}
      onSpeichern={async () => {
        if (!titel.trim()) {
          setTitelFehler('Bitte einen Titel eingeben.');
          throw new Error('Der Titel fehlt.');
        }
        setTitelFehler(undefined);
        const daten = { titel, beschreibung, zustaendigId: zustaendigId || null, faelligAm: faelligAm || null };
        if (aufgabe) await api.patch(`/module/aufgaben/${aufgabe.id}`, daten);
        else await api.post('/module/aufgaben', daten);
        onFertig();
      }}
    >
      {aufgabe?.herkunft ? (
        <Hinweis titel={`Angelegt aus dem Modul ${aufgabe.herkunft}`}>
          {aufgabe.herkunftLink ? (
            <Knopf art="sekundaer" zu={aufgabe.herkunftLink} icon="pfeilRechts">
              Zur Quelle
            </Knopf>
          ) : null}
        </Hinweis>
      ) : null}
      <Textfeld label="Titel" pflicht wert={titel} onAendern={setTitel} fehler={titelFehler} autoFokus={!aufgabe} />
      <Auswahl
        label="Zuständig"
        wert={zustaendigId}
        onAendern={setZustaendigId}
        leerText="Noch niemand"
        optionen={team.map((p) => ({ wert: p.id, text: p.name || p.email }))}
      />
      <Datum label="Fällig am" wert={faelligAm} onAendern={setFaelligAm} />
      <Textbereich label="Beschreibung" wert={beschreibung} onAendern={setBeschreibung} />
      {aufgabe ? (
        <Reihe>
          <Knopf klein art="gefahr" icon="muell" onClick={() => void loeschen()}>
            Löschen
          </Knopf>
        </Reihe>
      ) : null}
    </Formular>
  );
}
