import { lazy, Suspense, useMemo, useState, type ComponentType } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { MODULE } from '../module';
import { Hinweis, Laden, Reiter, Seite } from '../ui';
import { useSitzung } from '../ui/kontext';
import { Freigaben } from './freigaben';
import { ModulUebersicht } from './module';
import { ProfilBearbeiten } from './profil';
import { Sicherheit } from './sicherheit';
import { Team } from './team';
import { Vorschlaege } from './vorschlaege';
import { Zugang } from './zugang';

const modulEinstellungen = new Map<string, React.LazyExoticComponent<ComponentType>>();

/**
 * Admin mit Reitern: fest „Allgemein“, „Module“ und „Sicherheit“, dann ein Reiter je Modul mit Einstellungen.
 * Adresse: /admin/allgemein, /admin/module, /admin/sicherheit, /admin/<modul-id>
 */
export function AdminSeite() {
  const sitzung = useSitzung();
  const { '*': rest = '' } = useParams();
  const bereich = rest.split('/')[0];

  const [modulBereich, setModulBereich] = useState('uebersicht');
  const modulReiter = useMemo(() => MODULE.filter((m) => m.manifest.adminReiter && m.einstellungen), []);

  if (sitzung.rolle !== 'admin') {
    return (
      <Hinweis ton="warnung" titel="Nur für Admins">
        <p>Dieser Bereich ist nur für Admins sichtbar.</p>
      </Hinweis>
    );
  }
  if (!bereich) return <Navigate to="/admin/allgemein" replace />;

  const reiter = [
    { id: 'allgemein', titel: 'Allgemein' },
    { id: 'module', titel: 'Module' },
    { id: 'sicherheit', titel: 'Sicherheit' },
    ...modulReiter.map((m) => ({ id: m.manifest.id, titel: m.manifest.adminReiter! })),
  ];

  let inhalt: React.ReactNode;
  if (bereich === 'allgemein') {
    inhalt = (
      <Reiter
        eintraege={[
          { id: 'profil', titel: 'Profil', inhalt: <ProfilBearbeiten /> },
          { id: 'team', titel: 'Team', inhalt: <Team /> },
          { id: 'zugang', titel: 'Zugang', inhalt: <Zugang /> },
          { id: 'vorschlaege', titel: 'Vorschläge', inhalt: <Vorschlaege /> },
        ]}
      />
    );
  } else if (bereich === 'module') {
    inhalt = (
      <Reiter
        aktiv={modulBereich}
        onWechsel={setModulBereich}
        eintraege={[
          { id: 'uebersicht', titel: 'Übersicht', inhalt: <ModulUebersicht zuFreigaben={() => setModulBereich('freigaben')} /> },
          { id: 'freigaben', titel: 'Freigaben', inhalt: <Freigaben /> },
        ]}
      />
    );
  } else if (bereich === 'sicherheit') {
    inhalt = <Sicherheit />;
  } else {
    const eintrag = modulReiter.find((m) => m.manifest.id === bereich);
    if (!eintrag?.einstellungen) return <Navigate to="/admin/allgemein" replace />;
    if (!modulEinstellungen.has(bereich)) modulEinstellungen.set(bereich, lazy(eintrag.einstellungen));
    const Einstellungen = modulEinstellungen.get(bereich)!;
    inhalt = (
      <Suspense fallback={<Laden />}>
        <Einstellungen />
      </Suspense>
    );
  }

  return (
    <Seite titel="Admin" beschreibung="Profil, Team und Zugang, Module mit Freigaben, Sicherheit und die Einstellungen der Module.">
      <nav className="k-reiter-leiste" aria-label="Bereiche">
        {reiter.map((r) => (
          <Link key={r.id} to={`/admin/${r.id}`} className={`k-reiter${r.id === bereich ? ' aktiv' : ''}`} aria-current={r.id === bereich ? 'page' : undefined}>
            {r.titel}
          </Link>
        ))}
      </nav>
      {inhalt}
    </Seite>
  );
}
