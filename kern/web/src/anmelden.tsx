import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import type { OeffentlichesProfil } from './app';
import { Formular, Hinweis, Karte, Knopf, Stapel, Text, Textfeld } from './ui';
import { api } from './ui/daten';

function Rahmen({ profil, children }: { profil: OeffentlichesProfil; children: React.ReactNode }) {
  useEffect(() => {
    document.title = `Anmelden · ${profil.name}`;
  }, [profil.name]);
  return (
    <div className="k-anmelden">
      <div className="k-anmelden-karte">
        <Karte>
          <Stapel>
            {profil.erscheinungsbild.logoHell ? (
              <img className="k-anmelden-logo" src="/api/profil/logo/hell" alt={profil.name} />
            ) : (
              <h1 className="k-seite-titel">{profil.name}</h1>
            )}
            {children}
          </Stapel>
        </Karte>
        <p className="k-text k-text-klein k-text-leise" style={{ marginTop: 12, textAlign: 'center' }}>
          {profil.rechtliches.impressum ? <a href={profil.rechtliches.impressum}>Impressum</a> : null}
          {profil.rechtliches.impressum && profil.rechtliches.datenschutz ? ' · ' : null}
          {profil.rechtliches.datenschutz ? <a href={profil.rechtliches.datenschutz}>Datenschutz</a> : null}
          {profil.rechtliches.impressum || profil.rechtliches.datenschutz ? ' · ' : null}
          <Link to="/hinweise">Über Digitalmacher-OS</Link>
        </p>
      </div>
    </div>
  );
}

function weiterZiel(wert: string | null): string {
  return wert && wert.startsWith('/') && !wert.startsWith('//') ? wert : '/';
}

/** Anmeldung in zwei Schritten: Mailadresse, dann sechsstelliger Code aus der Mail. */
export function Anmelden({ profil, onAngemeldet }: { profil: OeffentlichesProfil; onAngemeldet: () => Promise<void> }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [schritt, setSchritt] = useState<'adresse' | 'code'>('adresse');
  const [parameter] = useSearchParams();
  const navigieren = useNavigate();
  const sie = profil.ansprache.form === 'Sie';

  if (schritt === 'adresse') {
    return (
      <Rahmen profil={profil}>
        <Text leise>{sie ? 'Geben Sie Ihre Mailadresse ein. Sie erhalten einen Code zum Anmelden.' : 'Gib deine Mailadresse ein. Du bekommst einen Code zum Anmelden.'}</Text>
        <Formular
          speichernText="Code anfordern"
          warnen={false}
          meldung={false}
          onSpeichern={async () => {
            await api.post('/anmeldung/anfordern', { email });
            setSchritt('code');
          }}
        >
          <Textfeld label="Mailadresse" typ="email" wert={email} onAendern={setEmail} autoFokus autoVervollstaendigen="email" pflicht />
        </Formular>
      </Rahmen>
    );
  }

  return (
    <Rahmen profil={profil}>
      <Hinweis ton="neutral">
        <p>
          Wenn diese Adresse Zugang hat, ist ein Code an <strong>{email}</strong> unterwegs. Er gilt 15 Minuten.
        </p>
      </Hinweis>
      <Formular
        speichernText="Anmelden"
        warnen={false}
        meldung={false}
        onSpeichern={async () => {
          await api.post('/anmeldung/einloesen', { email, code });
          await onAngemeldet();
          navigieren(weiterZiel(parameter.get('weiter')), { replace: true });
        }}
        onAbbrechen={() => {
          setCode('');
          setSchritt('adresse');
        }}
      >
        <Textfeld label="Code aus der Mail" wert={code} onAendern={(w) => setCode(w.replace(/\D/g, '').slice(0, 6))} autoFokus autoVervollstaendigen="one-time-code" pflicht />
      </Formular>
      <Text klein leise>
        {sie ? 'Keine Mail bekommen? Prüfen Sie den Spam-Ordner oder fordern Sie nach ein paar Minuten einen neuen Code an.' : 'Keine Mail bekommen? Schau im Spam-Ordner nach oder fordere nach ein paar Minuten einen neuen Code an.'}
      </Text>
    </Rahmen>
  );
}

/**
 * Magic-Link aus der Mail. Mail-Scanner rufen Links vorab auf; deshalb wird erst nach einem Klick
 * auf „Jetzt anmelden“ eingelöst. Das Token steht hinter # und erreicht so keinen Server-Log.
 */
export function LinkEinloesen({ profil, onAngemeldet }: { profil: OeffentlichesProfil; onAngemeldet: () => Promise<void> }) {
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const navigieren = useNavigate();
  const token = new URLSearchParams(window.location.hash.slice(1)).get('t');

  async function einloesen() {
    setLaedt(true);
    setFehler(null);
    try {
      await api.post('/anmeldung/einloesen', { token });
      history.replaceState(null, '', window.location.pathname);
      await onAngemeldet();
      navigieren('/', { replace: true });
    } catch (e) {
      setFehler(e instanceof Error ? e.message : String(e));
    } finally {
      setLaedt(false);
    }
  }

  return (
    <Rahmen profil={profil}>
      {!token ? (
        <Hinweis ton="warnung" titel="Der Link ist unvollständig">
          <p>Bitte den Code aus der Mail eingeben.</p>
        </Hinweis>
      ) : (
        <>
          <Text>{profil.ansprache.form === 'Sie' ? 'Fast geschafft. Klicken Sie, um sich anzumelden.' : 'Fast geschafft. Klick, um dich anzumelden.'}</Text>
          {fehler ? <Hinweis ton="fehler"><p>{fehler}</p></Hinweis> : null}
          <Knopf art="primaer" onClick={() => void einloesen()} laedt={laedt}>
            Jetzt anmelden
          </Knopf>
        </>
      )}
      <Knopf art="leise" zu="/anmelden">
        Mit Code anmelden
      </Knopf>
    </Rahmen>
  );
}
