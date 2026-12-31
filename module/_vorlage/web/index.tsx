import { useState } from 'react';
import { Route, Routes, useNavigate, useParams } from 'react-router';
import { api, datumText, Fehlermeldung, Formular, Karte, Knopf, Laden, Reihe, Seite, Stapel, Tabelle, Textfeld, useBestaetigung, useDaten, useMeldung, useProfil, useUngespeichert } from '@kern/ui';

// Seiten des Moduls unter /vorlage. Nur Bausteine aus @kern/ui, Daten nur über die API des Moduls.
// Aufbau nach docs/ui-regeln.md („Aufbau eines Moduls“): Hat das Modul mehr als einen Arbeitsbereich,
// bekommt jeder einen Reiter (gewählter Reiter in der Adresse, ?ansicht=…), nie untereinander.
// Einträge klappen in der Liste auf (Tabelle mit detail), nie auf einer eigenen Seite.
// Vorbild: module/aufgaben/web/index.tsx. Einstellungen nur in web/Einstellungen.tsx (Admin-Reiter).

interface Eintrag {
  id: string;
  name: string;
  erstelltAm: string;
}

export default function Vorlage() {
  return (
    <Routes>
      {/* Liste, /neu und /<id> zeigen dieselbe Seite: Der Eintrag klappt in der Liste auf. */}
      <Route path=":id?" element={<Liste />} />
    </Routes>
  );
}

function Liste() {
  const { daten, laedt, fehler, neuLaden } = useDaten<Eintrag[]>('/module/vorlage');
  const navigieren = useNavigate();
  const { id } = useParams();
  const neu = id === 'neu';
  function fertig() {
    navigieren('/vorlage');
    void neuLaden();
  }
  const sie = useProfil().ansprache.form === 'Sie';

  return (
    <Seite
      titel="Vorlage"
      beschreibung="Ein Satz, was man hier tun kann."
      aktion={
        <Knopf art="primaer" icon="plus" zu="/vorlage/neu">
          Neuer Eintrag
        </Knopf>
      }
    >
      <Stapel>
        {laedt && !daten ? <Laden /> : null}
        {fehler ? <Fehlermeldung fehler={fehler} erneut={neuLaden} /> : null}
        {neu ? (
          <Karte titel="Neuer Eintrag">
            <EintragFormular onFertig={fertig} />
          </Karte>
        ) : null}
        {daten ? (
          <Tabelle
            zeilen={daten}
            schluessel={(e) => e.id}
            suche={(e) => e.name}
            leer={{ titel: 'Noch keine Einträge', text: sie ? 'Legen Sie den ersten Eintrag an.' : 'Lege den ersten Eintrag an.' }}
            spalten={[
              { titel: 'Name', wert: (e) => e.name, sortieren: (e) => e.name },
              { titel: 'Angelegt', wert: (e) => datumText(e.erstelltAm), sortieren: (e) => e.erstelltAm },
            ]}
            offen={neu ? null : (id ?? null)}
            onOffen={(ziel) => navigieren(ziel ? `/vorlage/${ziel}` : '/vorlage')}
            detail={(e) => <EintragFormular eintrag={e} onFertig={fertig} />}
          />
        ) : null}
      </Stapel>
    </Seite>
  );
}

/** Anlegen und Bearbeiten. Speichern, Warnung vor ungespeicherten Änderungen und Strg+S bringt Formular mit. */
function EintragFormular({ eintrag, onFertig }: { eintrag?: Eintrag; onFertig: () => void }) {
  const bestaetigen = useBestaetigung();
  const melden = useMeldung();
  const ungespeichert = useUngespeichert();
  const [name, setName] = useState(eintrag?.name ?? '');

  async function loeschen() {
    if (!eintrag) return;
    if (!(await bestaetigen({ titel: 'Eintrag löschen?', text: `„${eintrag.name}“ wird endgültig gelöscht.`, bestaetigen: 'Löschen', gefahr: true }))) return;
    try {
      await api.delete(`/module/vorlage/${eintrag.id}`);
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
        if (eintrag) await api.patch(`/module/vorlage/${eintrag.id}`, { name });
        else await api.post('/module/vorlage', { name });
        onFertig();
      }}
    >
      <Textfeld label="Name" pflicht wert={name} onAendern={setName} autoFokus={!eintrag} />
      {eintrag ? (
        <Reihe>
          <Knopf klein art="gefahr" icon="muell" onClick={() => void loeschen()}>
            Löschen
          </Knopf>
        </Reihe>
      ) : null}
    </Formular>
  );
}
