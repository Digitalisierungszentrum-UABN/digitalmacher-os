import { useState } from 'react';
import type { Profil } from '@kern/vertrag';
import { api, Auswahl, Datei, Formular, Hinweis, Karte, Knopf, Raster, Reihe, Stapel, Text, Textbereich, Textfeld, Ueberschrift, useMeldung } from '../ui';
import { useProfil, useProfilSetzen } from '../ui/kontext';
import { ProfilVorschlagEinlesen } from './profil-vorschlag';

const zeilen = (liste?: string[]) => (liste ?? []).join('\n');
const liste = (text: string) =>
  text
    .split('\n')
    .map((z) => z.trim())
    .filter(Boolean);
const leerZuUndefined = (text: string) => (text.trim() ? text.trim() : undefined);

/** Das Unternehmensprofil im Admin. Schreiben nur hier; Module lesen es. */
export function ProfilBearbeiten() {
  const profil = useProfil();
  const setProfil = useProfilSetzen();
  const [p, setP] = useState<Profil>(structuredClone(profil));
  const [einlesen, setEinlesen] = useState(false);

  const setze = <B extends keyof Profil>(bereich: B, werte: Partial<Profil[B]>) =>
    setP((alt) => ({ ...alt, [bereich]: { ...alt[bereich], ...werte } }));

  function exportieren() {
    const datei = new Blob([JSON.stringify({ stand: new Date().toISOString().slice(0, 10), ...profil }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(datei);
    a.download = 'profil.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if (einlesen) {
    return (
      <ProfilVorschlagEinlesen
        onFertig={(neu) => {
          if (neu) {
            setProfil(neu);
            setP(structuredClone(neu));
          }
          setEinlesen(false);
        }}
      />
    );
  }

  return (
    <Stapel abstand="gross">
      <Reihe verteilt>
        <Text leise>Name, Erscheinungsbild, Ansprache und Kernaussagen des Unternehmens. Alle Module lesen sie von hier.</Text>
        <Reihe>
          <Knopf icon="hochladen" onClick={() => setEinlesen(true)}>
            Vorschlag einlesen
          </Knopf>
          <Knopf icon="herunterladen" onClick={exportieren}>
            Für Claude exportieren
          </Knopf>
        </Reihe>
      </Reihe>

      <Logos />

      <Formular
        onSpeichern={async () => {
          const neu = await api.put<Profil>('/profil', p);
          setProfil(neu);
          setP(structuredClone(neu));
        }}
      >
        <Ueberschrift>Plattform</Ueberschrift>
        <Textfeld label="Name der Plattform" platzhalter={p.identitaet.name} wert={p.plattform.name ?? ''} onAendern={(w) => setze('plattform', { name: leerZuUndefined(w) })} hilfe="Steht in Kopfzeile, Mails und Browser-Titel. Leer lassen für den Namen des Unternehmens." />
        <Textfeld label="Wofür ist die Plattform da?" wert={p.plattform.zweck ?? ''} onAendern={(w) => setze('plattform', { zweck: leerZuUndefined(w) })} hilfe="Ein Satz. Steht auf der Startseite und in der Einladungsmail." />

        <Ueberschrift>Identität</Ueberschrift>
        <Textfeld label="Name des Unternehmens" pflicht wert={p.identitaet.name} onAendern={(w) => setze('identitaet', { name: w })} hilfe="Steht im Fuß der Plattform („Betrieben von …“)." />
        <Raster spalte={220}>
          <Textfeld label="Rechtsform" wert={p.identitaet.rechtsform ?? ''} onAendern={(w) => setze('identitaet', { rechtsform: leerZuUndefined(w) })} />
          <Textfeld label="Gründungsjahr" typ="number" wert={p.identitaet.gruendungsjahr?.toString() ?? ''} onAendern={(w) => setze('identitaet', { gruendungsjahr: w ? Number(w) : undefined })} />
          <Textfeld label="Region" wert={p.identitaet.region ?? ''} onAendern={(w) => setze('identitaet', { region: leerZuUndefined(w) })} />
        </Raster>
        <Textbereich label="Adresse" zeilen={3} wert={p.identitaet.adresse ?? ''} onAendern={(w) => setze('identitaet', { adresse: leerZuUndefined(w) })} />
        <Textbereich label="Standorte" hilfe="Ein Standort je Zeile" zeilen={3} wert={zeilen(p.identitaet.standorte)} onAendern={(w) => setze('identitaet', { standorte: liste(w) })} />

        <Ueberschrift>Erscheinungsbild</Ueberschrift>
        <Raster spalte={220}>
          <Textfeld label="Primärfarbe" platzhalter="#2f5d8a" wert={p.erscheinungsbild.primaerfarbe ?? ''} onAendern={(w) => setze('erscheinungsbild', { primaerfarbe: leerZuUndefined(w) })} hilfe="Markenfarbe, z. B. aus dem Logo, als #rrggbb" />
          <Textfeld label="Farbe für Knöpfe und Links" platzhalter={p.erscheinungsbild.primaerfarbe ?? '#2f5d8a'} wert={p.erscheinungsbild.aktionsfarbe ?? ''} onAendern={(w) => setze('erscheinungsbild', { aktionsfarbe: leerZuUndefined(w) })} hilfe="Lesbare Variante der Markenfarbe. Leer = Primärfarbe" />
          <Textfeld label="Akzentfarbe" platzhalter="#e07a2f" wert={p.erscheinungsbild.akzentfarbe ?? ''} onAendern={(w) => setze('erscheinungsbild', { akzentfarbe: leerZuUndefined(w) })} hilfe="Zweite Markenfarbe, als #rrggbb" />
          <Textfeld label="Schrift" wert={p.erscheinungsbild.schrift ?? ''} onAendern={(w) => setze('erscheinungsbild', { schrift: leerZuUndefined(w) })} hilfe="Leer lassen für die Systemschrift" />
        </Raster>

        <Ueberschrift>Ansprache</Ueberschrift>
        <Auswahl
          label="Wie spricht die Plattform Menschen an?"
          wert={p.ansprache.form}
          onAendern={(w) => setze('ansprache', { form: w })}
          optionen={[
            { wert: 'du', text: 'du' },
            { wert: 'Sie', text: 'Sie' },
          ]}
        />
        <Textfeld label="Tonalität" platzhalter="z. B. sachlich, freundlich, direkt" wert={p.ansprache.tonalitaet ?? ''} onAendern={(w) => setze('ansprache', { tonalitaet: leerZuUndefined(w) })} />
        <Textbereich label="Beispieltexte" hilfe="Ein Beispiel je Zeile, z. B. eine typische Mail-Einleitung" wert={zeilen(p.ansprache.beispieltexte)} onAendern={(w) => setze('ansprache', { beispieltexte: liste(w) })} />
        <Textbereich label="Verbotene Begriffe" hilfe="Ein Begriff je Zeile" wert={zeilen(p.ansprache.verboteneBegriffe)} onAendern={(w) => setze('ansprache', { verboteneBegriffe: liste(w) })} />

        <Ueberschrift>Kernaussagen</Ueberschrift>
        <Textfeld label="Leitsatz" hilfe="Ein Satz: wofür das Unternehmen steht" wert={p.kernaussagen.leitsatz ?? ''} onAendern={(w) => setze('kernaussagen', { leitsatz: leerZuUndefined(w) })} />
        <Textbereich label="Kernaussagen" hilfe="Eine Aussage je Zeile, drei bis fünf" wert={zeilen(p.kernaussagen.aussagen)} onAendern={(w) => setze('kernaussagen', { aussagen: liste(w) })} />
        <Textbereich label="Was wir nie sagen" hilfe="Eine Aussage je Zeile" wert={zeilen(p.kernaussagen.nieSagen)} onAendern={(w) => setze('kernaussagen', { nieSagen: liste(w) })} />

        <Ueberschrift>Angebot</Ueberschrift>
        <Textfeld label="Branche" wert={p.angebot.branche ?? ''} onAendern={(w) => setze('angebot', { branche: leerZuUndefined(w) })} />
        <Textbereich label="Leistungen und Produkte" hilfe="Eine je Zeile" wert={zeilen(p.angebot.leistungen)} onAendern={(w) => setze('angebot', { leistungen: liste(w) })} />
        <Textbereich label="Zielgruppen" hilfe="Eine je Zeile" wert={zeilen(p.angebot.zielgruppen)} onAendern={(w) => setze('angebot', { zielgruppen: liste(w) })} />
        <Textbereich label="Was uns unterscheidet" wert={p.angebot.unterscheidung ?? ''} onAendern={(w) => setze('angebot', { unterscheidung: leerZuUndefined(w) })} />

        <Ueberschrift>Kanäle</Ueberschrift>
        <Raster spalte={260}>
          <Textfeld label="Website" typ="url" platzhalter="https://" wert={p.kanaele.website ?? ''} onAendern={(w) => setze('kanaele', { website: leerZuUndefined(w) })} />
          <Textfeld label="Newsletter" typ="url" platzhalter="https://" wert={p.kanaele.newsletter ?? ''} onAendern={(w) => setze('kanaele', { newsletter: leerZuUndefined(w) })} />
        </Raster>
        <Textbereich
          label="Social Media"
          hilfe="Ein Kanal je Zeile, z. B. LinkedIn: https://www.linkedin.com/company/…"
          wert={(p.kanaele.social ?? []).map((s) => `${s.name}: ${s.adresse}`).join('\n')}
          onAendern={(w) =>
            setze('kanaele', {
              social: liste(w).map((z) => {
                const trenner = z.indexOf(': ');
                return trenner > 0 ? { name: z.slice(0, trenner), adresse: z.slice(trenner + 2) } : { name: z, adresse: '' };
              }),
            })
          }
        />

        <Ueberschrift>Rechtliches</Ueberschrift>
        <Raster spalte={260}>
          <Textfeld label="Link zum Impressum" typ="url" platzhalter="https://" wert={p.rechtliches.impressum ?? ''} onAendern={(w) => setze('rechtliches', { impressum: leerZuUndefined(w) })} />
          <Textfeld label="Link zur Datenschutzerklärung" typ="url" platzhalter="https://" wert={p.rechtliches.datenschutz ?? ''} onAendern={(w) => setze('rechtliches', { datenschutz: leerZuUndefined(w) })} />
        </Raster>
        <Textfeld label="Verantwortlich" wert={p.rechtliches.verantwortlich ?? ''} onAendern={(w) => setze('rechtliches', { verantwortlich: leerZuUndefined(w) })} />
      </Formular>
    </Stapel>
  );
}

function Logos() {
  const profil = useProfil();
  const setProfil = useProfilSetzen();
  const melden = useMeldung();
  const [laedt, setLaedt] = useState<string | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  async function hochladen(variante: 'hell' | 'dunkel', datei: File | null) {
    if (!datei) return;
    setLaedt(variante);
    setFehler(null);
    try {
      const daten = new FormData();
      daten.append('datei', datei);
      setProfil(await api.post<Profil>(`/profil/logo/${variante}`, daten));
      setVersion((v) => v + 1);
      melden('Logo gespeichert');
    } catch (e) {
      setFehler(e instanceof Error ? e.message : String(e));
    } finally {
      setLaedt(null);
    }
  }

  return (
    <Karte titel="Logo">
      <Stapel>
        <Text leise>PNG, SVG, JPG oder WebP, höchstens 2 MB. Das helle Logo steht auf hellem Hintergrund, das dunkle auf dunklem.</Text>
        {fehler ? <Hinweis ton="fehler"><p>{fehler}</p></Hinweis> : null}
        <Raster spalte={260}>
          {(['hell', 'dunkel'] as const).map((v) => {
            const vorhanden = v === 'hell' ? profil.erscheinungsbild.logoHell : profil.erscheinungsbild.logoDunkel;
            return (
              <Stapel key={v} abstand="klein">
                {vorhanden ? <img src={`/api/profil/logo/${v}?v=${version}`} alt={`Logo ${v}`} style={{ maxHeight: 56, maxWidth: 220, objectFit: 'contain' }} /> : null}
                <Datei label={`Logo für ${v}en Hintergrund`} annehmen="image/png,image/svg+xml,image/jpeg,image/webp" onAendern={(d) => void hochladen(v, d)} hilfe={laedt === v ? 'Wird hochgeladen …' : undefined} />
              </Stapel>
            );
          })}
        </Raster>
      </Stapel>
    </Karte>
  );
}
