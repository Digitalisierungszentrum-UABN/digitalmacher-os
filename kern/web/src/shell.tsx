import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { plattformName } from '@kern/vertrag';
import { MODULE } from './module';
import { Icon } from './ui/icons';
import { useProfil, useSitzung, useSitzungSteuerung } from './ui/kontext';
import { useUngespeichert } from './ui/ungespeichert';

/** Hülle der angemeldeten Plattform: Navigation, Inhalt, Fuß mit Betreiber und Hinweisen. */
export function Shell() {
  const sitzung = useSitzung();
  const { abmelden } = useSitzungSteuerung();
  const ungespeichert = useUngespeichert();
  const profil = useProfil();
  const [menueOffen, setMenueOffen] = useState(false);
  const ort = useLocation();

  useEffect(() => setMenueOffen(false), [ort.pathname]);
  // Offenes Menü (schmale Bildschirme) schließt auch mit Escape
  useEffect(() => {
    if (!menueOffen) return;
    const taste = (e: KeyboardEvent) => e.key === 'Escape' && setMenueOffen(false);
    window.addEventListener('keydown', taste);
    return () => window.removeEventListener('keydown', taste);
  }, [menueOffen]);

  const meineModule = MODULE.filter((m) => sitzung.module.includes(m.manifest.id));
  const name = plattformName(profil);

  useEffect(() => {
    document.title = name;
  }, [name]);

  return (
    <div className="k-shell">
      <nav className={`k-nav${menueOffen ? ' offen' : ''}`} aria-label="Hauptnavigation">
        <Link to="/" className="k-nav-kopf" style={{ color: 'inherit', textDecoration: 'none' }}>
          {profil.erscheinungsbild.logoHell ? <img src="/api/profil/logo/hell" alt={name} /> : <span>{name}</span>}
        </Link>
        <NavLink to="/" end className="k-nav-link">
          <Icon name="haus" />
          Start
        </NavLink>
        {meineModule.map((m) => (
          <NavLink key={m.manifest.id} to={`/${m.manifest.id}`} className="k-nav-link">
            <Icon name={m.manifest.icon} />
            {m.manifest.name}
          </NavLink>
        ))}
        {sitzung.rolle === 'admin' ? (
          <>
            <div className="k-nav-trenner" />
            <NavLink to="/admin" className="k-nav-link">
              <Icon name="zahnrad" />
              Admin
            </NavLink>
          </>
        ) : null}
        <div className="k-nav-fuss">
          <div style={{ marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis' }} title={sitzung.email}>
            {sitzung.name || sitzung.email}
          </div>
          <button type="button" className="k-knopf k-knopf-leise k-knopf-klein" onClick={() => void ungespeichert.pruefen().then((weiter) => (weiter ? abmelden() : undefined))}>
            <Icon name="abmelden" groesse={16} />
            Abmelden
          </button>
        </div>
      </nav>
      {menueOffen ? <div className="k-nav-schleier" onClick={() => setMenueOffen(false)} aria-hidden="true" /> : null}
      <div className="k-haupt">
        <button type="button" className="k-knopf k-knopf-sekundaer k-menue-knopf" onClick={() => setMenueOffen((o) => !o)} aria-expanded={menueOffen}>
          <Icon name="menue" />
          Menü
        </button>
        <main className="k-inhalt">
          <Outlet />
        </main>
        <footer className="k-fuss">
          <span>Betrieben von {profil.identitaet.name}</span>
          {profil.rechtliches.impressum ? <a href={profil.rechtliches.impressum}>Impressum</a> : null}
          {profil.rechtliches.datenschutz ? <a href={profil.rechtliches.datenschutz}>Datenschutz</a> : null}
          <Link to="/hinweise">Über Digitalmacher-OS</Link>
        </footer>
      </div>
    </div>
  );
}
