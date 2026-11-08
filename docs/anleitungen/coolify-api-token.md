# Coolify: Domain, API und Token

Nach der Installation richtet Claude in Coolify alles für dich ein:
Datenbank, Plattform, Einstellungen, Ausrollen. Dafür braucht es drei
Handgriffe im Browser, die nur du machen kannst.

> Die Oberfläche von Coolify ändert sich gelegentlich. Heißt etwas anders
> als hier beschrieben, frag Claude.

## Vorher

- Coolify ist installiert. Claude hat dir die Adresse gesagt
  (`http://<server-ip>:8000`).
- Der DNS-Eintrag für Coolify (z. B. `coolify.firma.de`) zeigt auf den
  Server.

## 1. Anmelden

Adresse im Browser öffnen, mit deiner Mailadresse und dem Admin-Passwort
anmelden. Das Passwort steht in deinem Passwort-Manager. Oder du legst es im
Terminal in die Zwischenablage und fügst es ein:
`npm run zugang -- kopieren COOLIFY_ADMIN_PASSWORT`.

**Erscheint statt der Anmeldung eine Registrierung:** sofort selbst
registrieren (das erste Konto wird Admin) und Claude Bescheid geben.

Danach unter deinem Profil die **Zwei-Faktor-Anmeldung** einschalten.

## 2. Domain für Coolify setzen

**Settings** → **General** → Feld **Domain**: `https://coolify.firma.de`
eintragen, speichern. Coolify holt sich ein Zertifikat. Nach ein, zwei
Minuten die neue Adresse im Browser öffnen und dort weitermachen.

## 3. API einschalten

**Settings** → **Advanced** → Bereich **API** → **API access**
einschalten, speichern. Das Feld für erlaubte IP-Adressen leer lassen,
außer du weißt, von welcher festen Adresse aus du arbeitest.

## 4. Token erzeugen

1. **Keys & Tokens** → **API Tokens**.
2. Beschreibung: „Einrichtung Plattform“.
3. Laufzeit: **7 Tage**. Für die Einrichtung reicht das.
4. Rechte: **read:sensitive**, **write** und **deploy** (nicht „root“).
5. Erzeugen. Das Token wird **nur einmal** angezeigt. Kopieren.
6. Im eigenen Terminal eintragen:

   ```
   npm run zugang -- setzen COOLIFY_URL
   npm run zugang -- setzen COOLIFY_TOKEN
   ```

   Bei `COOLIFY_URL` die Adresse aus Schritt 2 eingeben, z. B.
   `https://coolify.firma.de`.
7. Claude im Chat sagen: „Coolify-Token ist eingetragen.“

## Nach der Einrichtung

Das Token läuft nach sieben Tagen von selbst ab. Brauchst du später wieder
Hilfe von Claude in Coolify, erzeugst du ein neues.
