# Fehlerbilder

Typische Fehler mit Erkennungszeichen und Lösung. Wenn etwas nicht geht,
schaut Claude zuerst hier nach und liest dann die Meldung, die den Grund
nennt (Build-Log und Container-Log in Coolify, Ausgabe von
`npm run pruefen`).

## Ausrollen mit Coolify

**Coolify meldet Erfolg, aber die Änderung ist nicht zu sehen.**
Der neue Container ist beim Start gestorben, Coolify hat auf den alten
zurückgerollt. Erkennbar an 404 auf neuen Seiten oder alten Inhalten.
→ Container-Log des Deploys in Coolify lesen. Häufigste Ursache: ein Fehler
beim Start der API, den der Build nicht findet. `npm run pruefen` startet
die API deshalb einmal ohne Datenbank.

**Deploy hängt bei „waiting for healthy“ und bricht ab.**
Der Healthcheck erreicht den Dienst nicht. → Pfad und Port im Healthcheck
von Coolify müssen zum Dienst passen (der Standard 80 passt nicht): API
`/api/health` auf Port `3001`, Web `/gesund` auf Port `3000`. Bei der API
zusätzlich prüfen, ob die Datenbank läuft; ohne sie meldet `/api/health`
einen Fehler.

Steht im Protokoll `wget: can't connect to remote host: Connection refused`,
obwohl der Dienst startet: Der Host im Healthcheck muss `127.0.0.1` sein,
nicht `localhost`. Im Alpine-Container löst wget `localhost` zuerst als
`::1` (IPv6) auf, die Dienste lauschen auf `0.0.0.0` (IPv4).
`npm run einrichten:coolify -- einrichten` setzt das seit 17.11.2026 selbst.

**Plattform zeigt „Die Plattform ist gerade nicht erreichbar“.**
Der Web-Dienst erreicht die API nicht. → `API_INTERN_ADRESSE` beim Web
prüfen (interner Name der API in Coolify, Port 3001). Läuft die API? Log
der API lesen.

**„Deployment failed“ nach sauberem Build.**
Meist ist die Platte voll beim Export des Images. → In Coolify unter
„Servers“ den Speicherplatz prüfen und alte Images aufräumen. **Nie**
`docker system prune --volumes` ausführen: Das löscht auch Datenbanken.

**Build hängt beim Herunterladen von Systempaketen.**
Langsamer Paketspiegel, kein Fehler im Code. → Deploy erneut starten.

**Weiße Fehlerseite nach dem Ausrollen.**
Web und API sind nicht auf demselben Stand. → Immer beide ausrollen. Wenn
Endpunkte entfernt werden: zuerst das Web ausrollen, dann die API.

**Zwei Deploys gleichzeitig scheitern oder dauern ewig.**
Ein kleiner Server hat nicht genug Speicher für zwei Builds. → Nacheinander
ausrollen.

**Neue Domain oder geänderte Variable wirkt nicht.**
Coolify übernimmt neue Domains und Umgebungsvariablen erst beim nächsten
Deploy. Variablen für das Web werden beim Build eingebaut. → Neu ausrollen.

**API meldet `EAI_AGAIN` oder `ENOTFOUND` mit dem Namen der Datenbank.**
Die Datenbank in Coolify läuft nicht. → Zuerst Status der Datenbank prüfen
und starten, dann die API neu starten.

**Nach `git push` passiert nichts.**
Der Webhook von GitHub erreicht Coolify nicht. Nach der Absicherung des
Servers sind nur noch 22, 80 und 443 offen. → Die Webhook-Adresse in der
GitHub-App von Coolify muss auf `https://<coolify-domain>/…` zeigen, nicht
auf `http://<ip>:8000`. GitHub folgt keinen Weiterleitungen.

**Coolify deployt nach einem Lauf des server-starter gar nicht mehr.**
Coolify verbindet sich als root per Schlüssel mit dem eigenen Server. Fehlt
sein Schlüssel in `/root/.ssh/authorized_keys` oder ist der root-Login ganz
gesperrt, geht nichts mehr. `npm run einrichten:server-absichern` setzt das
richtig: Im Coolify-Modus des server-starter darf root sich nur aus dem
Netz von Coolify per Schlüssel anmelden, und sein Schlüssel bleibt stehen.
Nach der Installation von Coolify muss dafür einmal `coolify-anbinden`
laufen. Wurde der server-starter anders ausgeführt: → mit
`npm run einrichten:server-absichern -- audit --server <ip>` prüfen und den
Schlüssel von Coolify wiederherstellen (in Coolify unter „Keys & Tokens“ →
„Private Keys“ liegt er; der öffentliche Teil lässt sich daraus erzeugen).
Notzugang über die Konsole des Anbieters.

## Anmeldung

**Magic-Link funktioniert nicht, „Link abgelaufen oder bereits benutzt“.**
Mail-Scanner (z. B. Microsoft 365 Safe Links) rufen Links vorab auf. Die
Plattform verlangt deshalb eine Bestätigung auf der Seite, bevor der Link
eingelöst wird. → Den Zahlencode aus derselben Mail eingeben.

**Mails kommen nicht oder stark verzögert an.**
Bei Versanddiensten mit geteilten Absender-Adressen drosselt Microsoft 365
zeitweise. → Im Protokoll des Mailversands nachsehen. Absender-Domain mit
SPF, DKIM und DMARC einrichten. Notausgang für Admins: Code im Protokoll des
Anbieters ablesen.

**Nach dem Ausrollen sind alle abgemeldet.**
Das Sitzungsgeheimnis (`SITZUNG_GEHEIMNIS`) hat sich geändert. → Nur ändern,
wenn alle Sitzungen beendet werden sollen.

**Admin hat sich ausgesperrt.**
→ In Coolify die Variable `ERSTER_ADMIN_EMAIL` auf die eigene Adresse setzen
und die API neu starten. Diese Adresse ist beim Start immer Admin.

## Daten

**Hochgeladene Dateien sind nach dem Ausrollen weg.**
Kein dauerhaftes Volume. → In Coolify für die API ein Volume auf
`/data/dateien` anlegen. Ohne Volume landen Dateien im Container und
verschwinden beim nächsten Deploy.

**Migration schlägt beim Start fehl.**
Die API führt vor dem Start die Migrationen aus. Scheitert eine, startet die
API nicht, Coolify rollt zurück. → Container-Log lesen. Nie eine Migration
nachträglich ändern, die schon ausgerollt ist. Stattdessen eine neue
anlegen.

## Prüfungen

**`npm run pruefen` meldet eine Änderung an einem gesperrten Modul.**
Eine Datei im Modul hat sich geändert. → Wenn die Änderung gewollt war:
`/modul-entsperren`. Wenn nicht: Änderung zurücknehmen
(`git checkout -- module/<id>`).

**Build ist grün, die API startet trotzdem nicht.**
Fehler beim Zusammenstecken der Bausteine (z. B. ein Modul nutzt einen
Service, ohne ihn einzubinden). Der Typ-Check findet das nicht. →
`npm run pruefen` startet die API ohne Datenbank und zeigt die Meldung.
