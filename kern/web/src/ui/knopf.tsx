import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon, type IconName } from './icons';

export interface KnopfProps {
  /** primaer: Hauptaktion (höchstens eine je Bereich). sekundaer: alles andere. gefahr: Löschen u. Ä., immer mit Bestätigung. leise: unauffällig. */
  art?: 'primaer' | 'sekundaer' | 'gefahr' | 'leise';
  onClick?: () => void;
  /** Macht den Knopf zu einem Link innerhalb der Plattform. */
  zu?: string;
  typ?: 'button' | 'submit';
  icon?: IconName | string;
  deaktiviert?: boolean;
  /** Zeigt, dass gerade etwas passiert, und verhindert doppeltes Klicken. */
  laedt?: boolean;
  klein?: boolean;
  /** Für Knöpfe nur mit Icon: Beschriftung für Screenreader. */
  beschriftung?: string;
  children?: ReactNode;
}

/** Jede Schaltfläche der Plattform. */
export function Knopf({ art = 'sekundaer', onClick, zu, typ = 'button', icon, deaktiviert, laedt, klein, beschriftung, children }: KnopfProps) {
  const klasse = ['k-knopf', `k-knopf-${art}`, klein && 'k-knopf-klein'].filter(Boolean).join(' ');
  const inhalt = (
    <>
      {laedt ? <span className="k-kreisel" style={{ width: 14, height: 14 }} /> : icon ? <Icon name={icon} groesse={16} /> : null}
      {children}
    </>
  );
  if (zu) {
    return (
      <Link to={zu} className={klasse} aria-label={beschriftung}>
        {inhalt}
      </Link>
    );
  }
  return (
    <button type={typ} className={klasse} onClick={onClick} disabled={deaktiviert || laedt} aria-label={beschriftung} aria-busy={laedt || undefined}>
      {inhalt}
    </button>
  );
}
