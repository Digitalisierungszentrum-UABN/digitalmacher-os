import haftungsausschluss from '../../../docs/haftungsausschluss.md?raw';
import { Karte, Seite } from './ui';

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

export function Hinweise() {
  // Nur der Wortlaut ab der ersten Trennlinie; die Zeilen davor erklären die Datei für das Repo.
  const wortlaut = haftungsausschluss.split(/\n---\n/).slice(1).join('\n\n');
  return (
    <div className="k-inhalt" style={{ margin: '0 auto' }}>
      <Seite titel="Hinweise" beschreibung="Diese Plattform basiert auf der offenen Vorlage Digitalmacher-OS.">
        <Karte titel="Haftungsausschluss">{absaetze(wortlaut)}</Karte>
      </Seite>
    </div>
  );
}
