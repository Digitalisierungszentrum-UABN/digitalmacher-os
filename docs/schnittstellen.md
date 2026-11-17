# Verbindungen zwischen Modulen

Erzeugt von `npm run pruefen` aus Manifesten und Tabellen der Module. Nicht von Hand ändern.
Regeln: `docs/modulvertrag.md`, Abschnitt „Verbindungen zwischen Modulen“.

## Daten der Module

Was jedes Modul in eigenen Tabellen pflegt. Vor einem neuen Modul oder einem Ausbau prüfen: Führt ein anderes Modul das schon?

### aufgaben

- **Aufgabe**: Eine Aufgabe im Team. Felder: `titel`, `beschreibung`, `zustaendigId`, `faelligAm`, `erledigtAm`, `herkunft`, `herkunftModul`, `herkunftLink`

## Schnittstellen

### `aufgabe.anlegen`

Legt eine Aufgabe an, mit Herkunft und Link zurück zur Quelle im aufrufenden Modul.

- Bietet an: `aufgaben`
- Genutzt von: noch niemand
- Ohne angemeldete Person aufrufbar: ja

Eingabe:

- `titel` (text, Pflicht): kurz, höchstens 200 Zeichen
- `beschreibung` (text)
- `zustaendigId` (text): id einer Person im Team; leer = niemand zugeordnet
- `faelligAm` (datum): JJJJ-MM-TT
- `herkunftLink` (text): Pfad in der Plattform zur Quelle, z. B. /datenschutz/dienstleister/abc

Antwort:

- `id` (text, Pflicht)
- `link` (text, Pflicht): Pfad zur Aufgabe, z. B. /aufgaben/abc

## Ereignisse

### `aufgabe.erledigt`

Eine Aufgabe wurde als erledigt markiert.

- Meldet: `aufgaben`
- Reagieren: noch niemand

Daten:

- `id` (text, Pflicht)
- `titel` (text, Pflicht)
- `herkunftModul` (text): id des Moduls, das die Aufgabe angelegt hat; leer bei Aufgaben von Hand
- `herkunftLink` (text)
- `erledigtAm` (datum, Pflicht)
