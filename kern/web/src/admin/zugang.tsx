import { useEffect, useState } from 'react';
import { api, Auswahl, Fehlermeldung, Formular, Hinweis, Laden, Textbereich, useDaten } from '../ui';

interface ZugangDaten {
  modus: 'domain' | 'einladung';
  domains: string[];
}

/** Wer darf hinein? Alle mit Adresse der Firmen-Domain oder nur, wen ein Admin einlädt. Offene Registrierung gibt es nicht. */
export function Zugang() {
  const { daten, laedt, fehler, neuLaden } = useDaten<ZugangDaten>('/einstellungen/zugang');
  const [modus, setModus] = useState<ZugangDaten['modus']>('einladung');
  const [domains, setDomains] = useState('');

  useEffect(() => {
    if (daten) {
      setModus(daten.modus);
      setDomains(daten.domains.join('\n'));
    }
  }, [daten]);

  if (laedt && !daten) return <Laden />;
  if (fehler) return <Fehlermeldung fehler={fehler} erneut={neuLaden} />;

  return (
    <Formular
      onSpeichern={() =>
        api.put('/einstellungen/zugang', {
          modus,
          domains: domains
            .split(/[\n,]/)
            .map((d) => d.trim().replace(/^@/, ''))
            .filter(Boolean),
        })
      }
    >
      <Auswahl
        label="Wer darf sich anmelden?"
        wert={modus}
        onAendern={setModus}
        optionen={[
          { wert: 'einladung', text: 'Nur, wen ein Admin einlädt' },
          { wert: 'domain', text: 'Alle mit einer Mailadresse unserer Domain' },
        ]}
      />
      {modus === 'domain' ? (
        <>
          <Textbereich label="Domains" hilfe="Eine je Zeile, ohne @, z. B. firma.de" zeilen={3} wert={domains} onAendern={setDomains} pflicht />
          <Hinweis ton="neutral">
            <p>Wer sich zum ersten Mal mit einer Adresse dieser Domains anmeldet, bekommt automatisch die Rolle „Team“. Freigaben regelst du unter „Freigaben“.</p>
          </Hinweis>
        </>
      ) : null}
    </Formular>
  );
}
