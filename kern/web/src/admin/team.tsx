import { useState } from 'react';
import type { Rolle } from '@kern/vertrag';
import {
  api,
  Auswahl,
  datumText,
  Fehlermeldung,
  Formular,
  Haken,
  Karte,
  Knopf,
  Laden,
  Raster,
  Stapel,
  Statusmarke,
  Tabelle,
  Textfeld,
  useBestaetigung,
  useDaten,
  useMeldung,
  useUngespeichert,
} from '../ui';
import { useSitzung } from '../ui/kontext';

interface Nutzer {
  id: string;
  email: string;
  name: string | null;
  rolle: Rolle;
  aktiv: boolean;
  erstelltAm: string;
  letzteAnmeldung: string | null;
}

const ROLLEN: { wert: Rolle; text: string }[] = [
  { wert: 'team', text: 'Team: benutzt freigegebene Module' },
  { wert: 'leitung', text: 'Leitung: dazu Auswertungen, die Module dafür vorsehen' },
  { wert: 'admin', text: 'Admin: verwaltet Plattform, Profil, Team und Freigaben' },
];
const ROLLE_KURZ: Record<Rolle, string> = { team: 'Team', leitung: 'Leitung', admin: 'Admin' };

export function Team() {
  const { daten, laedt, fehler, neuLaden } = useDaten<Nutzer[]>('/nutzende');
  const [einladen, setEinladen] = useState(false);
  const [offen, setOffen] = useState<string | null>(null);
  const ungespeichert = useUngespeichert();

  if (laedt && !daten) return <Laden />;
  if (fehler) return <Fehlermeldung fehler={fehler} erneut={neuLaden} />;

  const admins = (daten ?? []).filter((n) => n.rolle === 'admin' && n.aktiv).length;

  return (
    <Stapel>
      {einladen ? <Einladen onFertig={() => { setEinladen(false); void neuLaden(); }} /> : null}
      {admins < 2 ? (
        <Karte>
          <Statusmarke ton="warnung">Empfehlung</Statusmarke> Tragt eine zweite Person als Admin ein. Fällt die erste aus, kommt sonst niemand mehr an die Einstellungen.
        </Karte>
      ) : null}
      <Tabelle
        zeilen={daten ?? []}
        schluessel={(n) => n.id}
        suche={(n) => `${n.name ?? ''} ${n.email}`}
        aktionen={
          <Knopf art="primaer" icon="plus" onClick={async () => { if (await ungespeichert.pruefen()) { setOffen(null); setEinladen(true); } }}>
            Person einladen
          </Knopf>
        }
        leer={{ titel: 'Noch niemand eingetragen', text: 'Lade die erste Person ein.', icon: 'personen' }}
        offen={offen}
        onOffen={(id) => { setEinladen(false); setOffen(id); }}
        detail={(n, schliessen) => <Bearbeiten nutzer={n} onFertig={() => { schliessen(); void neuLaden(); }} />}
        spalten={[
          { titel: 'Name', wert: (n) => n.name || '–', sortieren: (n) => n.name ?? '' },
          { titel: 'Mailadresse', wert: (n) => n.email, sortieren: (n) => n.email },
          { titel: 'Rolle', wert: (n) => ROLLE_KURZ[n.rolle], sortieren: (n) => n.rolle },
          { titel: 'Status', wert: (n) => (n.aktiv ? <Statusmarke ton="gut">aktiv</Statusmarke> : <Statusmarke ton="fehler">gesperrt</Statusmarke>) },
          { titel: 'Zuletzt angemeldet', wert: (n) => datumText(n.letzteAnmeldung), sortieren: (n) => n.letzteAnmeldung ?? '' },
        ]}
      />
    </Stapel>
  );
}

function Einladen({ onFertig }: { onFertig: () => void }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [rolle, setRolle] = useState<Rolle>('team');
  const melden = useMeldung();
  return (
    <Karte titel="Person einladen">
      <Formular
        speichernText="Einladen"
        meldung={false}
        onAbbrechen={onFertig}
        onSpeichern={async () => {
          const neu = await api.post<{ mailVersendet: boolean }>('/nutzende', { email, name: name || undefined, rolle });
          melden(neu.mailVersendet ? 'Eingeladen, die Mail ist unterwegs' : 'Eingeladen, aber die Mail konnte nicht gesendet werden', neu.mailVersendet ? 'erfolg' : 'fehler');
          onFertig();
        }}
      >
        <Raster spalte={240}>
          <Textfeld label="Mailadresse" typ="email" pflicht wert={email} onAendern={setEmail} autoFokus />
          <Textfeld label="Name" wert={name} onAendern={setName} />
        </Raster>
        <Auswahl label="Rolle" wert={rolle} onAendern={setRolle} optionen={ROLLEN} />
      </Formular>
    </Karte>
  );
}

function Bearbeiten({ nutzer, onFertig }: { nutzer: Nutzer; onFertig: () => void }) {
  const sitzung = useSitzung();
  const bestaetigen = useBestaetigung();
  const melden = useMeldung();
  const [name, setName] = useState(nutzer.name ?? '');
  const [rolle, setRolle] = useState<Rolle>(nutzer.rolle);
  const [aktiv, setAktiv] = useState(nutzer.aktiv);
  const ichSelbst = nutzer.id === sitzung.id;

  return (
    <Formular
      onAbbrechen={onFertig}
      onSpeichern={async () => {
        if (!aktiv && nutzer.aktiv) {
          const ja = await bestaetigen({ titel: 'Zugang sperren?', text: `${nutzer.email} kann sich danach nicht mehr anmelden. Laufende Sitzungen enden sofort.`, bestaetigen: 'Sperren', gefahr: true });
          if (!ja) return false;
        }
        await api.patch(`/nutzende/${nutzer.id}`, { name: name || null, rolle, aktiv });
        onFertig();
        return true;
      }}
    >
      <Textfeld label="Name" wert={name} onAendern={setName} />
      <Auswahl label="Rolle" wert={rolle} onAendern={setRolle} optionen={ROLLEN} hilfe={ichSelbst ? 'Das bist du. Gibst du die Admin-Rolle ab, kommst du nicht mehr in diesen Bereich.' : undefined} />
      <Haken label="Zugang aktiv" wert={aktiv} onAendern={setAktiv} hilfe="Gesperrte Personen können sich nicht anmelden. Ihre Daten bleiben erhalten." />
      <div>
        <Knopf
          klein
          icon="abmelden"
          onClick={async () => {
            await api.post(`/nutzende/${nutzer.id}/abmelden`);
            melden('Auf allen Geräten abgemeldet');
          }}
        >
          Auf allen Geräten abmelden
        </Knopf>
      </div>
    </Formular>
  );
}
