import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import type { Profil, Sitzung } from '@kern/vertrag';
import { AdminSeite } from './admin/admin';
import { Anmelden, LinkEinloesen } from './anmelden';
import { Hinweise } from './hinweise';
import { ModulRahmen } from './modul-rahmen';
import { Shell } from './shell';
import { Startseite } from './startseite';
import { api, ApiFehler, beiAbmeldung } from './ui/daten';
import { DialogProvider } from './ui/dialog';
import { Fehlermeldung, Laden } from './ui/grundlagen';
import { farbenSetzen, ProfilProvider, SitzungProvider } from './ui/kontext';

export interface OeffentlichesProfil {
  name: string;
  erscheinungsbild: Profil['erscheinungsbild'];
  ansprache: { form: 'du' | 'Sie' };
  rechtliches: { impressum?: string; datenschutz?: string };
}

type Zustand =
  | { art: 'laedt' }
  | { art: 'fehler'; meldung: string }
  | { art: 'abgemeldet'; oeffentlich: OeffentlichesProfil }
  | { art: 'angemeldet'; sitzung: Sitzung; profil: Profil; oeffentlich: OeffentlichesProfil };

export function App() {
  const [zustand, setZustand] = useState<Zustand>({ art: 'laedt' });
  const navigieren = useNavigate();
  const ort = useLocation();

  const laden = useCallback(async () => {
    try {
      const oeffentlich = await api.get<OeffentlichesProfil>('/profil/oeffentlich');
      farbenSetzen(oeffentlich);
      try {
        const [sitzung, profil] = await Promise.all([api.get<Sitzung>('/anmeldung/ich'), api.get<Profil>('/profil')]);
        setZustand({ art: 'angemeldet', sitzung, profil, oeffentlich });
      } catch (e) {
        if (e instanceof ApiFehler && e.status === 401) setZustand({ art: 'abgemeldet', oeffentlich });
        else throw e;
      }
    } catch (e) {
      setZustand({ art: 'fehler', meldung: e instanceof Error ? e.message : String(e) });
    }
  }, []);

  useEffect(() => {
    void laden();
  }, [laden]);

  useEffect(
    () =>
      beiAbmeldung(() =>
        setZustand((z) => (z.art === 'angemeldet' ? { art: 'abgemeldet', oeffentlich: z.oeffentlich } : z)),
      ),
    [],
  );

  const abmelden = useCallback(async () => {
    await api.post('/anmeldung/abmelden').catch(() => undefined);
    setZustand((z) => (z.art === 'angemeldet' ? { art: 'abgemeldet', oeffentlich: z.oeffentlich } : z));
    navigieren('/anmelden');
  }, [navigieren]);

  if (zustand.art === 'laedt') return <Laden />;
  if (zustand.art === 'fehler') {
    return (
      <div className="k-anmelden">
        <div className="k-anmelden-karte">
          <Fehlermeldung fehler={zustand.meldung} erneut={() => void laden()} />
        </div>
      </div>
    );
  }

  if (zustand.art === 'abgemeldet') {
    const ziel = ort.pathname.startsWith('/anmelden') ? '/' : `${ort.pathname}${ort.search}`;
    return (
      <DialogProvider>
        <Routes>
          <Route path="/anmelden" element={<Anmelden profil={zustand.oeffentlich} onAngemeldet={laden} />} />
          <Route path="/anmelden/link" element={<LinkEinloesen profil={zustand.oeffentlich} onAngemeldet={laden} />} />
          <Route path="/hinweise" element={<Hinweise />} />
          <Route path="*" element={<Navigate to={`/anmelden?weiter=${encodeURIComponent(ziel)}`} replace />} />
        </Routes>
      </DialogProvider>
    );
  }

  return (
    <SitzungProvider wert={{ sitzung: zustand.sitzung, neuLaden: laden, abmelden }}>
      <ProfilProvider profil={zustand.profil}>
        <DialogProvider>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<Startseite />} />
              <Route path="admin/*" element={<AdminSeite />} />
              <Route path="hinweise" element={<Hinweise />} />
              <Route path="anmelden/*" element={<Navigate to="/" replace />} />
              <Route path=":modulId/*" element={<ModulRahmen />} />
            </Route>
          </Routes>
        </DialogProvider>
      </ProfilProvider>
    </SitzungProvider>
  );
}
