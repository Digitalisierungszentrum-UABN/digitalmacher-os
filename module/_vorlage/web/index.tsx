import { useEffect, useState } from 'react';
import { Route, Routes, useNavigate, useParams } from 'react-router';
import { api, datumText, Fehlermeldung, Formular, Knopf, Laden, Seite, Tabelle, Textfeld, useBestaetigung, useDaten, useMeldung, useProfil } from '@kern/ui';

// Seiten des Moduls unter /vorlage. Nur Bausteine aus @kern/ui, Daten nur über die API des Moduls.
// Aufbau nach docs/ui-regeln.md („Aufbau eines Moduls“): Hat das Modul mehr als einen Arbeitsbereich,
// bekommt jeder einen Reiter (gewählter Reiter in der Adresse, ?ansicht=…), nie untereinander.
// Vorbild: module/aufgaben/web/index.tsx. Einstellungen nur in web/Einstellungen.tsx (Admin-Reiter).

interface Eintrag {
  id: string;
  name: string;
  erstelltAm: string;
}

export default function Vorlage() {
  return (
    <Routes>
      <Route index element={<Liste />} />
      <Route path="neu" element={<Bearbeiten />} />
      <Route path=":id" element={<Bearbeiten />} />
    </Routes>
  );
}

function Liste() {
  const { daten, laedt, fehler, neuLaden } = useDaten<Eintrag[]>('/module/vorlage');
  const navigieren = useNavigate();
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
      {laedt && !daten ? <Laden /> : null}
      {fehler ? <Fehlermeldung fehler={fehler} erneut={neuLaden} /> : null}
      {daten ? (
        <Tabelle
          zeilen={daten}
          schluessel={(e) => e.id}
          suche={(e) => e.name}
          onZeileKlick={(e) => navigieren(`/vorlage/${e.id}`)}
          leer={{
            titel: 'Noch keine Einträge',
            text: sie ? 'Legen Sie den ersten Eintrag an.' : 'Lege den ersten Eintrag an.',
            aktion: (
              <Knopf art="primaer" icon="plus" zu="/vorlage/neu">
                Neuer Eintrag
              </Knopf>
            ),
          }}
          spalten={[
            { titel: 'Name', wert: (e) => e.name, sortieren: (e) => e.name },
            { titel: 'Angelegt', wert: (e) => datumText(e.erstelltAm), sortieren: (e) => e.erstelltAm },
          ]}
        />
      ) : null}
    </Seite>
  );
}

function Bearbeiten() {
  const { id } = useParams();
  const neu = !id;
  const vorhanden = useDaten<Eintrag>(neu ? null : `/module/vorlage/${id}`);
  const navigieren = useNavigate();
  const bestaetigen = useBestaetigung();
  const melden = useMeldung();
  const [name, setName] = useState('');

  useEffect(() => {
    if (vorhanden.daten) setName(vorhanden.daten.name);
  }, [vorhanden.daten]);

  if (!neu && vorhanden.laedt && !vorhanden.daten) return <Laden />;
  if (vorhanden.fehler) return <Fehlermeldung fehler={vorhanden.fehler} erneut={vorhanden.neuLaden} />;

  async function loeschen() {
    if (!(await bestaetigen({ titel: 'Eintrag löschen?', text: `„${name}“ wird endgültig gelöscht.`, bestaetigen: 'Löschen', gefahr: true }))) return;
    await api.delete(`/module/vorlage/${id}`);
    melden('Gelöscht');
    navigieren('/vorlage');
  }

  return (
    <Seite
      titel={neu ? 'Neuer Eintrag' : name || 'Eintrag'}
      zurueck={{ zu: '/vorlage', text: 'Alle Einträge' }}
      aktion={
        neu ? undefined : (
          <Knopf art="gefahr" icon="muell" onClick={() => void loeschen()}>
            Löschen
          </Knopf>
        )
      }
    >
      <Formular
        onAbbrechen={() => navigieren('/vorlage')}
        onSpeichern={async () => {
          if (neu) await api.post('/module/vorlage', { name });
          else await api.patch(`/module/vorlage/${id}`, { name });
          navigieren('/vorlage');
        }}
      >
        <Textfeld label="Name" pflicht wert={name} onAendern={setName} autoFokus={neu} />
      </Formular>
    </Seite>
  );
}
