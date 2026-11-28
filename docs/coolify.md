# Plattform mit Coolify aufbauen (per Klick)

> **Rückfallebene.** Normalerweise richtet Claude die Plattform per API ein:
> `npm run einrichten:coolify -- einrichten` und `… ausrollen` (siehe
> `/plattform-einrichten`, Abschnitt 6). Diese Anleitung beschreibt
> denselben Aufbau per Klick, falls die API nicht nutzbar ist, und hilft
> beim Verstehen, was die Skripte anlegen.

Claude führt dich durch, du klickst in Coolify und trägst Geheimnisse
selbst ein. Die Werte stehen in der Datei der Zugänge; im Assistenten legst
du sie mit „in Zwischenablage kopieren“ in die Zwischenablage (ohne
Assistent im eigenen Terminal mit `npm run zugang -- kopieren <NAME>`) und
fügst sie in Coolify ein. Angezeigt werden sie nie.

> Die Oberfläche von Coolify ändert sich gelegentlich. Heißt ein Menüpunkt
> anders als hier beschrieben, sieht Claude in der aktuellen Dokumentation
> von Coolify nach, statt zu raten.

## So hängt alles zusammen

```
Internet ──HTTPS──▶ Coolify-Proxy ──▶ web (Port 3000) ──intern──▶ api (Port 3001) ──▶ PostgreSQL
                                        │                              │
                                        └ liefert die Oberfläche       └ Volume /data/dateien
```

- **web** hat die öffentliche Domain der Plattform. Er liefert die
  Oberfläche aus und reicht `/api/...` intern an die API weiter.
- **api** hat **keine** öffentliche Domain. Sie ist nur im internen Netz von
  Coolify erreichbar. Das verkleinert die Angriffsfläche.
- **PostgreSQL** ist eine Datenbank in Coolify, ebenfalls nur intern.
- Web und API werden aus demselben Repo gebaut, je mit eigenem Dockerfile
  unter `deploy/`.

## Voraussetzungen

- Server abgesichert (Pflichtpunkte S1 bis S5 grün)
- Coolify installiert, Admin-Konto mit Zwei-Faktor-Anmeldung, Coolify unter
  eigener Domain mit HTTPS (Pflichtpunkt L3)
- DNS-Eintrag der Plattform (z. B. `plattform.firma.de`) zeigt auf den
  Server
- Zugangsdaten für den Mailversand (SMTP)

## 1. Projekt und GitHub

1. In Coolify ein **Projekt** anlegen, z. B. „Plattform“, mit der Umgebung
   „production“.
2. Unter „Sources“ eine **GitHub-App** anlegen und nur für dieses Repo
   freigeben. Die Webhook-Adresse muss mit `https://<coolify-domain>`
   beginnen, nicht mit einer IP und Port 8000 (siehe `docs/fehlerbilder.md`).

## 2. Datenbank

1. Im Projekt **+ New → Database → PostgreSQL** anlegen. Die aktuelle
   Hauptversion von PostgreSQL wählen.
2. Nicht öffentlich machen.
3. Starten. Die interne Verbindungsadresse („Postgres URL (internal)“) wird
   gleich bei der API gebraucht.

## 3. API

1. **+ New → Application → Private Repository (with GitHub App)**, dieses
   Repo, Branch `main`.
2. Build Pack **Dockerfile**, Basisverzeichnis `/`, Dockerfile-Pfad
   `deploy/api.Dockerfile`.
3. **Keine Domain** eintragen. Port: `3001`.
4. **Persistent Storage**: Volume mit Ziel `/data/dateien` anlegen. Ohne
   Volume sind hochgeladene Dateien nach dem nächsten Ausrollen weg.
5. **Environment Variables** (Erklärung in `.env.example`):
   - `DATABASE_URL`: interne Adresse der Datenbank aus Schritt 2
   - `SITZUNG_GEHEIMNIS`: erzeugt mit `npm run geheimnisse`, kopieren im Assistenten
   - `PLATTFORM_ADRESSE`: z. B. `https://plattform.firma.de`
   - `ERSTER_ADMIN_EMAIL`: Mailadresse der Person, die die Plattform betreut
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_BENUTZER`, `SMTP_PASSWORT`, `SMTP_ABSENDER`
6. **Healthcheck**: Pfad `/api/health`, Port `3001`. Das Dockerfile bringt
   den Healthcheck bereits mit.
7. Den **internen Namen** der API notieren, unter dem andere Dienste im
   Netz von Coolify sie erreichen. In der aktuellen Doku von Coolify
   nachsehen, wo er steht (meist der Container-Name bzw. ein Netzwerk-Alias).

## 4. Web

1. Wieder **+ New → Application** mit demselben Repo und Branch.
2. Build Pack **Dockerfile**, Basisverzeichnis `/`, Dockerfile-Pfad
   `deploy/web.Dockerfile`.
3. **Domain**: `https://plattform.firma.de`. Port: `3000`.
4. **Environment Variables**:
   - `API_INTERN_ADRESSE`: `http://<interner-name-der-api>:3001`
5. **Healthcheck**: Pfad `/gesund`, Port `3000`.

## 5. Ausrollen und prüfen

1. Zuerst die **API** ausrollen, dann das **Web**. Nicht beide gleichzeitig
   bauen; ein kleiner Server hat dafür nicht genug Speicher.
2. Im Log der API nachsehen: Die Migrationen laufen, danach „API läuft auf
   Port 3001“.
3. Prüfen (Pflichtpunkte L1 bis L4):
   - `https://plattform.firma.de/api/health` antwortet mit `{"status":"ok"}`
   - `http://plattform.firma.de` leitet auf HTTPS um
   - Anmeldung mit `ERSTER_ADMIN_EMAIL` funktioniert, der Code kommt per Mail
4. Im Admin unter **Allgemein → Zugang** festlegen, wer sich anmelden darf
   (Pflichtpunkt L9).

## Danach

- Jeder Push auf `main` rollt API und Web neu aus. Vorher immer
  `npm run pruefen`. Die Prüfung läuft zusätzlich in GitHub Actions.
- Backup einrichten und Restore testen: `docs/backup.md`.
- In GitHub unter **Settings → Code security** die Hinweise auf
  Sicherheitslücken in Paketen einschalten (Dependabot alerts). GitHub
  meldet dann, wenn ein verwendetes Paket eine bekannte Lücke hat.
