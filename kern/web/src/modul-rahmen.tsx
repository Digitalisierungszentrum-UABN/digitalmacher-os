import { lazy, Suspense, useMemo, useState, type ComponentType } from 'react';
import { useParams } from 'react-router';
import { modul } from './module';
import { Hinweis, Knopf, Laden, Leerzustand } from './ui';
import { useSitzung } from './ui/kontext';

const geladen = new Map<string, React.LazyExoticComponent<ComponentType>>();

/** Bindet die Seiten eines Moduls unter /<id> ein, wenn die Person es benutzen darf. */
export function ModulRahmen() {
  const { modulId = '' } = useParams();
  const sitzung = useSitzung();
  const eintrag = modul(modulId);
  const [historieOffen, setHistorieOffen] = useState(false);

  const Seiten = useMemo(() => {
    if (!eintrag?.seiten) return null;
    if (!geladen.has(modulId)) geladen.set(modulId, lazy(eintrag.seiten));
    return geladen.get(modulId)!;
  }, [eintrag, modulId]);

  if (!eintrag || !Seiten) {
    return <Leerzustand icon="suche" titel="Seite nicht gefunden" text="Diese Adresse gibt es auf der Plattform nicht." aktion={<Knopf zu="/">Zur Startseite</Knopf>} />;
  }
  if (!sitzung.module.includes(modulId)) {
    return (
      <Hinweis ton="warnung" titel="Nicht freigegeben">
        <p>Das Modul „{eintrag.manifest.name}“ ist für dich nicht freigegeben. Wende dich an einen Admin.</p>
      </Hinweis>
    );
  }

  const historie = eintrag.historie
    .split('\n')
    .filter((z) => z.trim().startsWith('- '))
    .map((z) => z.trim().slice(2));

  return (
    <div>
      <Suspense fallback={<Laden />}>
        <Seiten />
      </Suspense>
      {historie.length ? (
        <div style={{ marginTop: 48, borderTop: '1px solid var(--linie)', paddingTop: 12 }}>
          <Knopf art="leise" klein icon="historie" onClick={() => setHistorieOffen((o) => !o)}>
            {historieOffen ? 'Änderungshistorie ausblenden' : 'Änderungshistorie'}
          </Knopf>
          {historieOffen ? (
            <ul className="k-text-klein k-text-leise" style={{ margin: '8px 0 0', paddingLeft: 20 }}>
              {historie.map((z, i) => (
                <li key={i}>{z}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
