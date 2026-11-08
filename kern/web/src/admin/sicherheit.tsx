import { datumZeitText, Fehlermeldung, Hinweis, Karte, Laden, Raster, Stapel, Statusmarke, Tabelle, Text, Ueberschrift, useDaten, type Ton } from '../ui';

type Zeile = Record<string, string>;

interface SicherheitDaten {
  stand: {
    ausgefuellt: boolean;
    haftungsausschluss?: Zeile[];
    dienste?: Zeile[];
    pflichtpunkte?: Zeile[];
    sicherheitshinweise?: Zeile[];
    eingelesenAm?: string;
  };
  version: { commit: string | null; node: string };
  zugaenge: { admins: number; fehlversuche24h: number; anfragenOhneZugang24h: number };
  protokoll: { id: string; aktion: string; nutzerId: string | null; details: unknown; zeitpunkt: string }[];
}

function ampel(stand = ''): Ton {
  const s = stand.toLowerCase();
  if (s.includes('rot')) return 'fehler';
  if (s.includes('gelb')) return 'warnung';
  if (s.includes('grün') || s.includes('gruen') || s.includes('erledigt')) return 'gut';
  return 'neutral';
}

const AKTIONEN: Record<string, string> = {
  'anmeldung.erfolgreich': 'Anmeldung',
  'anmeldung.code-falsch': 'Falscher Code',
  'anmeldung.ohne-zugang': 'Anfrage ohne Zugang',
  'nutzer.angelegt': 'Person angelegt',
  'nutzer.eingeladen': 'Person eingeladen',
  'nutzer.geaendert': 'Person geändert',
  'nutzer.abgemeldet': 'Überall abgemeldet',
  'einstellung.geaendert': 'Einstellung geändert',
  'freigabe.geaendert': 'Freigabe geändert',
  'erster-admin.wiederhergestellt': 'Erster Admin wiederhergestellt',
  'profil.vorschlag.uebernommen': 'Profilvorschlag übernommen',
  'profil.vorschlag.verworfen': 'Profilvorschlag verworfen',
};

/**
 * Bereich „Sicherheit“: nicht abschaltbar. Richtet sich an die Person, die die Plattform betreut.
 * Backup, Restore-Test, Pflichtpunkte und Hinweise kommen aus docs/plattform.md (Stand beim letzten Ausrollen).
 */
export function Sicherheit() {
  const { daten, laedt, fehler, neuLaden } = useDaten<SicherheitDaten>('/sicherheit');
  if (laedt && !daten) return <Laden />;
  if (fehler) return <Fehlermeldung fehler={fehler} erneut={neuLaden} />;
  if (!daten) return null;

  const { stand, zugaenge } = daten;
  const hinweise = (stand.sicherheitshinweise ?? []).filter((h) => !/erledigt/i.test(h.Stand ?? ''));
  const rote = (stand.pflichtpunkte ?? []).filter((p) => ampel(p.Stand) === 'fehler');
  const datenbank = (stand.dienste ?? []).find((d) => /datenbank/i.test(d.Dienst ?? ''));

  return (
    <Stapel abstand="gross">
      {!stand.ausgefuellt ? (
        <Hinweis ton="warnung" titel="docs/plattform.md ist noch nicht ausgefüllt">
          <p>In Claude Code mit /plattform-einrichten beginnen. Danach steht hier der Stand von Backup, Restore-Test und Pflichtpunkten.</p>
        </Hinweis>
      ) : null}
      {hinweise.length ? (
        <Hinweis ton="fehler" titel={`${hinweise.length} offene Sicherheitshinweise`}>
          <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>
            {hinweise.map((h, i) => (
              <li key={i}>
                {h.Hinweis} {h.Seit ? `(seit ${h.Seit})` : ''}
              </li>
            ))}
          </ul>
        </Hinweis>
      ) : null}
      {rote.length ? (
        <Hinweis ton="fehler" titel="Offene Pflichtpunkte">
          <p>{rote.map((p) => `${p['Nr.']} ${p.Punkt}`).join(' · ')}</p>
        </Hinweis>
      ) : null}

      <Raster spalte={220}>
        <Karte titel="Letztes Backup" icon="ordner">
          <Text>{datenbank?.['Letztes Backup'] || 'unbekannt'}</Text>
        </Karte>
        <Karte titel="Letzter Restore-Test" icon="historie">
          <Text>{datenbank?.['Letzter Restore-Test'] || 'noch keiner'}</Text>
        </Karte>
        <Karte titel="Admins" icon="personen">
          <Text>{zugaenge.admins}</Text>
          {zugaenge.admins < 2 ? <Statusmarke ton="warnung">Vertretung fehlt</Statusmarke> : null}
        </Karte>
        <Karte titel="Letzte 24 Stunden" icon="schild">
          <Text>{zugaenge.fehlversuche24h} falsche Codes</Text>
          <Text leise klein>
            {zugaenge.anfragenOhneZugang24h} Anfragen ohne Zugang
          </Text>
        </Karte>
      </Raster>
      <Text leise klein>
        Stand aus docs/plattform.md vom {datumZeitText(stand.eingelesenAm)} · Version {daten.version.commit ?? 'unbekannt'} · Node {daten.version.node}
      </Text>

      {stand.pflichtpunkte?.length ? (
        <Stapel abstand="klein">
          <Ueberschrift>Pflichtpunkte</Ueberschrift>
          <Tabelle
            zeilen={stand.pflichtpunkte}
            schluessel={(p) => `${p['Nr.']}-${p.Punkt}`}
            leer={{ titel: 'Keine Pflichtpunkte', text: '' }}
            spalten={[
              { titel: 'Nr.', wert: (p) => p['Nr.'] },
              { titel: 'Punkt', wert: (p) => p.Punkt },
              { titel: 'Stand', wert: (p) => <Statusmarke ton={ampel(p.Stand)}>{p.Stand || 'offen'}</Statusmarke> },
              { titel: 'Datum', wert: (p) => p.Datum || '–' },
            ]}
          />
        </Stapel>
      ) : null}

      <Stapel abstand="klein">
        <Ueberschrift>Protokoll</Ueberschrift>
        <Tabelle
          zeilen={daten.protokoll}
          schluessel={(e) => e.id}
          leer={{ titel: 'Noch keine Einträge', text: 'Anmeldungen und Änderungen an Zugängen erscheinen hier.', icon: 'liste' }}
          spalten={[
            { titel: 'Zeitpunkt', wert: (e) => datumZeitText(e.zeitpunkt) },
            { titel: 'Was', wert: (e) => AKTIONEN[e.aktion] ?? e.aktion },
            { titel: 'Details', wert: (e) => (e.details ? Object.entries(e.details as object).map(([k, v]) => `${k}: ${String(v)}`).join(', ') : '–') },
          ]}
        />
      </Stapel>
    </Stapel>
  );
}
