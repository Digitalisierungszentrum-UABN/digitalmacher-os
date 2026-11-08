// Kleine Helfer für die Markdown-Dateien der Vorlage (docs/plattform.md, docs/anleitungen/*.md).
// Bewusst ohne Zusatzpakete.

/** Zeilen unter einer Überschrift (## oder ###) bis zur nächsten. */
export function abschnitt(text, ueberschrift) {
  const zeilen = text.split(/\r?\n/);
  const start = zeilen.findIndex((z) => /^#{2,3}\s/.test(z) && z.replace(/^#+\s*/, '').trim() === ueberschrift);
  if (start < 0) return [];
  const ende = zeilen.findIndex((z, i) => i > start && /^#{2,3}\s/.test(z));
  return zeilen.slice(start + 1, ende < 0 ? undefined : ende);
}

/** Erste Markdown-Tabelle in den Zeilen als Liste von Objekten (Spaltenkopf → Wert). */
export function tabelle(zeilen) {
  const tz = zeilen.filter((z) => z.trim().startsWith('|'));
  if (tz.length < 2) return [];
  const zellen = (z) =>
    z
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((c) => c.trim().replace(/`/g, ''));
  const kopf = zellen(tz[0]);
  return tz
    .slice(2)
    .map(zellen)
    .filter((r) => r.some((c) => c !== ''))
    .map((r) => Object.fromEntries(kopf.map((k, i) => [k, r[i] ?? ''])));
}

function maskieren(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Inline: `code`, **fett**, Bilder, Videos (Link auf .mp4/.webm), Links. */
function inline(text, basis) {
  let t = maskieren(text);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img src="${pfad(src, basis)}" alt="${alt}">`);
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+\.(?:mp4|webm))\)/g, (_, titel, src) => `<video controls preload="metadata" src="${pfad(src, basis)}" title="${titel}"></video>`);
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, titel, ziel) =>
    /^https?:\/\//.test(ziel) ? `<a href="${ziel}" target="_blank" rel="noreferrer">${titel}</a>` : /\.md$/.test(ziel) ? `<a href="#" data-anleitung="${ziel.replace(/\.md$/, '')}">${titel}</a>` : titel,
  );
  return t;
}

function pfad(src, basis) {
  if (/^https?:\/\//.test(src)) return src;
  return `${basis}/${src.replace(/^\.\//, '')}`;
}

/** Einfaches Markdown → HTML für die Anleitungen: Überschriften, Absätze, Listen, Zitate, Code, Tabellen. */
export function zuHtml(text, basis = '/anleitungen') {
  const zeilen = text.split(/\r?\n/);
  const html = [];
  let i = 0;
  while (i < zeilen.length) {
    const z = zeilen[i];
    if (/^```/.test(z)) {
      const code = [];
      i++;
      while (i < zeilen.length && !/^```/.test(zeilen[i])) code.push(zeilen[i++]);
      i++;
      html.push(`<pre><code>${maskieren(code.join('\n'))}</code></pre>`);
      continue;
    }
    const h = z.match(/^(#{1,4})\s+(.*)/);
    if (h) {
      const ebene = Math.min(h[1].length + 1, 5);
      html.push(`<h${ebene}>${inline(h[2], basis)}</h${ebene}>`);
      i++;
      continue;
    }
    if (/^\s*\|/.test(z)) {
      const tz = [];
      while (i < zeilen.length && /^\s*\|/.test(zeilen[i])) tz.push(zeilen[i++]);
      const zellen = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const kopf = zellen(tz[0]);
      const rumpf = tz.slice(2).map(zellen);
      html.push(
        `<table><thead><tr>${kopf.map((k) => `<th>${inline(k, basis)}</th>`).join('')}</tr></thead><tbody>${rumpf
          .map((r) => `<tr>${r.map((c) => `<td>${inline(c, basis)}</td>`).join('')}</tr>`)
          .join('')}</tbody></table>`,
      );
      continue;
    }
    if (/^\s*>/.test(z)) {
      const zitat = [];
      while (i < zeilen.length && /^\s*>/.test(zeilen[i])) zitat.push(zeilen[i++].replace(/^\s*>\s?/, ''));
      html.push(`<blockquote>${zuHtml(zitat.join('\n'), basis)}</blockquote>`);
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(z)) {
      const geordnet = /^\s*\d+\./.test(z);
      const punkte = [];
      while (i < zeilen.length && (/^\s*([-*]|\d+\.)\s+/.test(zeilen[i]) || (/^\s{2,}\S/.test(zeilen[i]) && punkte.length))) {
        if (/^\s*([-*]|\d+\.)\s+/.test(zeilen[i])) punkte.push(zeilen[i].replace(/^\s*([-*]|\d+\.)\s+/, '').replace(/^\[( |x)\]\s*/, (m) => (m.includes('x') ? '☑ ' : '☐ ')));
        else punkte[punkte.length - 1] += ` ${zeilen[i].trim()}`;
        i++;
      }
      const tag = geordnet ? 'ol' : 'ul';
      html.push(`<${tag}>${punkte.map((p) => `<li>${inline(p, basis)}</li>`).join('')}</${tag}>`);
      continue;
    }
    if (!z.trim()) {
      i++;
      continue;
    }
    const absatz = [];
    while (i < zeilen.length && zeilen[i].trim() && !/^(#|```|\s*\||\s*>|\s*([-*]|\d+\.)\s)/.test(zeilen[i])) absatz.push(zeilen[i++].trim());
    html.push(`<p>${inline(absatz.join(' '), basis)}</p>`);
  }
  return html.join('\n');
}
