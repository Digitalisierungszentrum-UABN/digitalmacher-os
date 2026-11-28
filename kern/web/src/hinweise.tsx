import type { ReactNode } from 'react';
import haftungsausschluss from '../../../docs/haftungsausschluss.md?raw';
import { Karte, Seite } from './ui';
import logo from './ueber/digitalmacher-os.svg';
import dzLogo from './ueber/dz-logo.svg';
import foerdererIw from './ueber/foerderer-iw40.png';
import foerdererLaend from './ueber/foerderer-digital-laend.png';
import foerdererWm from './ueber/foerderer-wm-bw.png';

/** Einfaches Markdown für den Haftungsausschluss: Absätze, Überschriften, **fett**. */
function absaetze(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block && block !== '---')
    .map((block, i) => {
      if (block.startsWith('# ')) return null;
      const teile = block.replace(/\n/g, ' ').split(/\*\*(.+?)\*\*/g);
      return (
        <p key={i} style={{ margin: '0 0 12px' }}>
          {teile.map((t, j) => (j % 2 ? <strong key={j}>{t}</strong> : t))}
        </p>
      );
    });
}

const DZ = 'https://digitalisierungszentrum-uab.de/';

/** Externer Link: öffnet in neuem Fenster, ohne etwas über die Plattform mitzugeben. */
function Extern({ zu, art = 'sekundaer', children }: { zu: string; art?: 'primaer' | 'sekundaer'; children: ReactNode }) {
  return (
    <a className={`k-knopf k-knopf-${art}`} href={zu} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

/**
 * Über Digitalmacher-OS: wer die Vorlage herausgibt und warum, Förderer, Haftungsausschluss.
 * Erreichbar über den Fuß der Plattform, auch ohne Anmeldung. Lädt nichts von fremden Servern;
 * die Links öffnen die Website des DZ erst beim Klick.
 */
export function Hinweise() {
  // Nur der Wortlaut ab der ersten Trennlinie; die Zeilen davor erklären die Datei für das Repo.
  const wortlaut = haftungsausschluss.split(/\n---\n/).slice(1).join('\n\n');
  return (
    <div className="k-inhalt" style={{ margin: '0 auto' }}>
      <Seite titel="Über Digitalmacher-OS" beschreibung="Diese Plattform basiert auf der offenen Vorlage Digitalmacher-OS.">
        <div className="k-dz">
          <section className="k-dz-kopf">
            <div className="k-dz-markenbalken" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="k-dz-kopf-innen">
              <img src={logo} alt="Digitalmacher-OS" width={233} height={74} />
              <p>
                Eine offene Vorlage, mit der Unternehmen der Region ihre eigene, sichere Plattform aufbauen und darauf mit KI-Unterstützung eigene Werkzeuge
                entwickeln.
              </p>
            </div>
          </section>

          <Karte titel="Warum es Digitalmacher-OS gibt">
            <p>
              Mit KI-Werkzeugen können Unternehmen heute eigene kleine Anwendungen bauen. Oft entstehen dabei Inseln: jedes Werkzeug an einem anderen Ort,
              ohne Anmeldung, ohne Backup, jedes sieht anders aus.
            </p>
            <p>
              Digitalmacher-OS gibt dafür einen festen Rahmen. Jedes neue Werkzeug wird ein Modul in derselben Plattform: ein Login für das Team, ein
              Erscheinungsbild, dieselben Regeln für Sicherheit und Datenschutz.
            </p>
            <div className="k-dz-drei">
              <div>
                <strong>Eigener Server</strong>
                Die Plattform läuft beim Unternehmen selbst, auf einem Server in Deutschland oder im eigenen Haus.
              </div>
              <div>
                <strong>Eigene Daten</strong>
                Alle Daten bleiben beim Unternehmen. Die Plattform meldet nichts an das DZ oder an Dritte.
              </div>
              <div>
                <strong>Eigene Werkzeuge</strong>
                Neue Module entstehen mit KI-Unterstützung, Schritt für Schritt geführt, mit Prüfungen vor jedem Ausrollen.
              </div>
            </div>
          </Karte>

          <section className="k-karte k-dz-herausgeber">
            <img src={dzLogo} alt="Digitalisierungszentrum" width={64} height={80} />
            <div>
              <h2 className="k-karte-titel">Herausgegeben vom Digitalisierungszentrum Ulm | Alb-Donau | Biberach | Neu-Ulm</h2>
              <p>
                Das Digitalisierungszentrum unterstützt kleine und mittlere Unternehmen der Region bei der Digitalisierung. Digitalmacher-OS beruht auf den
                Erfahrungen mit der eigenen Plattform des DZ: Ein kleines Team hat sich damit in wenigen Monaten über ein Dutzend Werkzeuge unter einem Dach
                gebaut.
              </p>
              <p className="k-dz-leise">Mit freundlicher Unterstützung der Innolizer GmbH (Fachbeirat).</p>
              <div className="k-dz-links">
                <Extern zu={DZ} art="primaer">
                  Website des DZ
                </Extern>
                <Extern zu={`${DZ}veranstaltungskalender/`}>Veranstaltungskalender</Extern>
                <Extern zu={`${DZ}weitere-beratungen/`}>Beratung</Extern>
              </div>
            </div>
          </section>

          <section className="k-karte k-dz-foerderer">
            <h2 className="k-karte-titel">Gefördert durch</h2>
            <div className="k-dz-foerderlogos">
              <img src={foerdererIw} alt="Initiative Wirtschaft 4.0 Baden-Württemberg" height={48} />
              <img src={foerdererLaend} alt="digital.LÄND" height={48} />
              <img src={foerdererWm} alt="Ministerium für Wirtschaft, Handwerk und Tourismus Baden-Württemberg" height={48} />
            </div>
            <p className="k-dz-leise">
              Das Digitalisierungszentrum ist ein Projekt des Vereins Digitalisierungsregion Ulm | Alb-Donau | Biberach | Neu-Ulm e.V. und wird vom
              Ministerium für Wirtschaft, Handwerk und Tourismus Baden-Württemberg im Rahmen des Digital Hub-Netzwerks Baden-Württemberg gefördert.{' '}
              <a href={`${DZ}foerderer/`} target="_blank" rel="noopener noreferrer">
                Unsere Förderer
              </a>
            </p>
          </section>

          <Karte titel="Haftungsausschluss">{absaetze(wortlaut)}</Karte>
        </div>
      </Seite>
    </div>
  );
}
