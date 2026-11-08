// Gemeinsame Helfer für die Einrichtungsskripte. Kein Skript gibt je einen Zugang aus.

// Fehler verständlich melden statt mit Stacktrace.
for (const ereignis of ['uncaughtException', 'unhandledRejection']) {
  process.on(ereignis, (e) => {
    console.error(`Fehler: ${e?.message ?? e}`);
    process.exit(1);
  });
}

/** Argumente der Form --name wert bzw. --schalter. */
export function argumente(liste = process.argv.slice(3)) {
  const a = {};
  for (let i = 0; i < liste.length; i++) {
    if (!liste[i].startsWith('--')) continue;
    const name = liste[i].slice(2);
    const naechstes = liste[i + 1];
    if (naechstes === undefined || naechstes.startsWith('--')) a[name] = true;
    else {
      a[name] = naechstes;
      i++;
    }
  }
  return a;
}

export function pflicht(a, name, beispiel) {
  if (!a[name] || a[name] === true) abbrechen(`--${name} fehlt${beispiel ? `, z. B. --${name} ${beispiel}` : ''}.`);
  return a[name];
}

export function abbrechen(text) {
  console.error(`Fehler: ${text}`);
  process.exit(1);
}

/**
 * JSON-Aufruf einer API. Bei Fehlern eine verständliche Meldung, nie mit Token.
 * `geheim` sind Werte, die in einer Fehlermeldung nie auftauchen dürfen.
 */
export async function aufruf(basis, token, methode, pfad, daten, geheim = []) {
  let antwort;
  try {
    antwort = await fetch(`${basis}${pfad}`, {
      method: methode,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        ...(daten === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: daten === undefined ? undefined : JSON.stringify(daten),
    });
  } catch (e) {
    abbrechen(`Keine Verbindung zu ${basis} (${e.cause?.code ?? e.message}). Adresse und Internetverbindung prüfen.`);
  }
  const text = await antwort.text();
  let inhalt = null;
  try {
    inhalt = text ? JSON.parse(text) : null;
  } catch {
    inhalt = text;
  }
  if (!antwort.ok) {
    let meldung = typeof inhalt === 'object' && inhalt ? JSON.stringify(inhalt.error ?? inhalt.message ?? inhalt.errors ?? inhalt) : String(inhalt).slice(0, 300);
    for (const g of [token, ...geheim]) if (g) meldung = meldung.split(g).join('[GESCHWÄRZT]');
    const hinweis =
      antwort.status === 401
        ? ' Der Schlüssel ist ungültig oder abgelaufen.'
        : antwort.status === 403
          ? ' Dem Schlüssel fehlen Rechte.'
          : antwort.status === 404
            ? ' Nicht gefunden.'
            : '';
    const fehler = new Error(`${methode} ${pfad}: ${antwort.status}.${hinweis} ${meldung}`);
    fehler.status = antwort.status;
    throw fehler;
  }
  return inhalt;
}

export function warten(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
