import type { Modul } from '@kern/vertrag';

/**
 * Verbindungen eines Moduls in Alltagssprache, z. B. „nutzt Aufgaben (aufgabe.anlegen)“.
 * Gemeinsam für Admin → Module → Übersicht und Freigaben.
 */
export function verbindungen(m: Modul, alle: readonly Modul[]): string[] {
  const anbieter = (name: string) => alle.find((x) => x.bietetAn?.some((s) => typeof s === 'object' && s.name === name));
  const melder = (name: string) => alle.find((x) => x.meldet?.some((e) => typeof e === 'object' && e.name === name));

  const nutzt = (m.nutzt ?? []).map((s) => {
    const a = anbieter(s);
    return a ? `nutzt ${a.name} (${s})` : `nutzt ${s}, nicht installiert`;
  });
  const bietet = (m.bietetAn ?? [])
    .filter((s) => typeof s === 'object')
    .map((s) => {
      const nutzer = alle.filter((x) => x.nutzt?.includes(s.name)).map((x) => x.name);
      return `bietet ${s.name}${nutzer.length ? ` für ${nutzer.join(', ')}` : ''}`;
    });
  const hoert = (m.hoert ?? []).map((e) => {
    const a = melder(e);
    return a ? `reagiert auf ${e} aus ${a.name}` : `reagiert auf ${e}, nicht installiert`;
  });
  const meldet = (m.meldet ?? [])
    .filter((e) => typeof e === 'object')
    .map((e) => {
      const hoerende = alle.filter((x) => x.hoert?.includes(e.name)).map((x) => x.name);
      return `meldet ${e.name}${hoerende.length ? ` an ${hoerende.join(', ')}` : ''}`;
    });
  return [...nutzt, ...bietet, ...hoert, ...meldet];
}
