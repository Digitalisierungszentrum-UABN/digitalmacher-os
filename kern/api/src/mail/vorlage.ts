// HTML-Gerüst für Mails der Plattform. Der Knopf ist „bulletproof“ gebaut:
// VML für das klassische Outlook (Word-Engine), Tabelle mit Padding an der Zelle für alle anderen.

export interface MailInhalt {
  /** Name der Plattform bzw. des Unternehmens, steht oben */
  kopf: string;
  /** Farbe des Knopfs als #rrggbb, sonst neutral */
  farbe?: string;
  /** Absätze vor dem Knopf */
  absaetze: string[];
  /** großer Code, z. B. für die Anmeldung */
  code?: string;
  knopf?: { text: string; link: string };
  /** Absätze nach dem Knopf, klein */
  hinweise?: string[];
  fuss?: string;
}

const NEUTRAL = '#1f2937';

function maskieren(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function farbe(wert?: string): string {
  return wert && /^#[0-9a-f]{6}$/i.test(wert) ? wert : NEUTRAL;
}

function knopfHtml(text: string, link: string, hintergrund: string): string {
  const t = maskieren(text);
  const l = maskieren(link);
  return `<tr><td align="center" style="padding:12px 36px 16px 36px;">
<!--[if mso]>
<div style="mso-line-height-rule:exactly;line-height:64px;">
<v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${l}" style="height:48px;v-text-anchor:middle;width:280px;" arcsize="50%" stroke="f" fillcolor="${hintergrund}">
<w:anchorlock/>
<center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${t}</center>
</v:roundrect>
</div>
<![endif]-->
<!--[if !mso]><!-- -->
<table role="presentation" width="280" cellpadding="0" cellspacing="0" border="0" align="center" style="width:280px;margin:0 auto;">
<tr><td align="center" bgcolor="${hintergrund}" style="padding:14px 20px;border-radius:999px;">
<a href="${l}" target="_blank" style="display:block;font-family:Arial,sans-serif;font-size:16px;font-weight:700;line-height:20px;color:#ffffff;text-decoration:none;text-align:center;white-space:nowrap;">${t.replace(/ /g, '&nbsp;')}</a>
</td></tr>
</table>
<!--<![endif]-->
</td></tr>`;
}

export function mailHtml(inhalt: MailInhalt): string {
  const akzent = farbe(inhalt.farbe);
  const absatz = (text: string, klein = false) =>
    `<tr><td style="padding:0 36px 14px 36px;font-family:Arial,sans-serif;font-size:${klein ? 13 : 16}px;line-height:1.5;color:${klein ? '#6b7280' : '#1f2937'};">${maskieren(text)}</td></tr>`;
  const teile = [
    `<tr><td style="padding:28px 36px 18px 36px;font-family:Arial,sans-serif;font-size:20px;font-weight:bold;color:${akzent};">${maskieren(inhalt.kopf)}</td></tr>`,
    ...inhalt.absaetze.map((a) => absatz(a)),
    inhalt.code
      ? `<tr><td align="center" style="padding:8px 36px 18px 36px;font-family:'Courier New',monospace;font-size:32px;font-weight:bold;letter-spacing:6px;color:#111827;">${maskieren(inhalt.code)}</td></tr>`
      : '',
    inhalt.knopf ? knopfHtml(inhalt.knopf.text, inhalt.knopf.link, akzent) : '',
    ...(inhalt.hinweise ?? []).map((h) => absatz(h, true)),
    inhalt.fuss ? absatz(inhalt.fuss, true) : '',
  ];
  return `<!DOCTYPE html>
<html lang="de" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<!--[if gte mso 9]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
<title>${maskieren(inhalt.kopf)}</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3f4f6;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:560px;background:#ffffff;border-radius:12px;">
${teile.join('\n')}
<tr><td style="height:16px;line-height:16px;font-size:16px;">&nbsp;</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

export function mailText(inhalt: MailInhalt): string {
  return [
    inhalt.kopf,
    '',
    ...inhalt.absaetze,
    inhalt.code ? `\n    ${inhalt.code}\n` : '',
    inhalt.knopf ? `${inhalt.knopf.text}: ${inhalt.knopf.link}` : '',
    '',
    ...(inhalt.hinweise ?? []),
    inhalt.fuss ?? '',
  ]
    .filter((zeile, i, alle) => !(zeile === '' && alle[i - 1] === ''))
    .join('\n');
}
