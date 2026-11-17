import { useState } from 'react';
import type { Profil } from '@kern/vertrag';
import { api, Auswahl, Datei, Formular, Hinweis, Karte, Raster, Stapel, Text, Textfeld, Ueberschrift, useMeldung } from '../ui';
import { useProfil, useProfilSetzen } from '../ui/kontext';

const leerZuUndefined = (text: string) => (text.trim() ? text.trim() : undefined);

/**
 * Admin → Allgemein → Plattform: was die Plattform beim Laufen braucht (Name, Ansprache, Farben,
 * Logo, rechtliche Links). Wonach Claude Module baut, steht im Repo unter gestaltung/.
 */
export function ProfilBearbeiten() {
  const profil = useProfil();
  const setProfil = useProfilSetzen();
  const [p, setP] = useState<Profil>(structuredClone(profil));

  const setze = <B extends keyof Profil>(bereich: B, werte: Partial<Profil[B]>) =>
    setP((alt) => ({ ...alt, [bereich]: { ...alt[bereich], ...werte } }));

  return (
    <Stapel abstand="gross">
      <Text leise>
        Name, Ansprache, Farben, Logo und rechtliche Links der Plattform. Änderungen gelten sofort, für alle Module. Wonach Claude neue Module baut (Ton,
        Kernaussagen, Gestaltung), steht im Repo unter gestaltung/ und wird im Chat mit Claude geändert.
      </Text>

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
        <Textfeld label="Name des Unternehmens" pflicht wert={p.identitaet.name} onAendern={(w) => setze('identitaet', { name: w })} hilfe="Steht im Fuß der Plattform („Betrieben von …“)." />
        <Auswahl
          label="Wie spricht die Plattform Menschen an?"
          wert={p.ansprache.form}
          onAendern={(w) => setze('ansprache', { form: w })}
          optionen={[
            { wert: 'du', text: 'du' },
            { wert: 'Sie', text: 'Sie' },
          ]}
          hilfe="Gilt für Anmeldung, Mails und Texte der Plattform selbst. Die Texte der Module sind fest eingebaut; soll sich dort die Ansprache ändern, mit Claude besprechen."
        />

        <Ueberschrift>Farben</Ueberschrift>
        <Raster spalte={220}>
          <Textfeld label="Markenfarbe" platzhalter="#2f5d8a" wert={p.erscheinungsbild.primaerfarbe ?? ''} onAendern={(w) => setze('erscheinungsbild', { primaerfarbe: leerZuUndefined(w) })} hilfe="Z. B. aus dem Logo, als #rrggbb. Für Flächen und Hervorhebungen" />
          <Textfeld label="Farbe für Knöpfe und Links" platzhalter={p.erscheinungsbild.primaerfarbe ?? '#2f5d8a'} wert={p.erscheinungsbild.aktionsfarbe ?? ''} onAendern={(w) => setze('erscheinungsbild', { aktionsfarbe: leerZuUndefined(w) })} hilfe="Lesbare Variante der Markenfarbe. Leer = Markenfarbe" />
          <Textfeld label="Akzentfarbe" platzhalter="#e07a2f" wert={p.erscheinungsbild.akzentfarbe ?? ''} onAendern={(w) => setze('erscheinungsbild', { akzentfarbe: leerZuUndefined(w) })} hilfe="Zweite Markenfarbe, sparsam eingesetzt" />
        </Raster>

        <Ueberschrift>Rechtliches</Ueberschrift>
        <Raster spalte={260}>
          <Textfeld label="Link zum Impressum" typ="url" platzhalter="https://" wert={p.rechtliches.impressum ?? ''} onAendern={(w) => setze('rechtliches', { impressum: leerZuUndefined(w) })} />
          <Textfeld label="Link zur Datenschutzerklärung" typ="url" platzhalter="https://" wert={p.rechtliches.datenschutz ?? ''} onAendern={(w) => setze('rechtliches', { datenschutz: leerZuUndefined(w) })} />
        </Raster>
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
