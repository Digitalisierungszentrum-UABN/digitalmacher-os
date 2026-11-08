# Professionalisieren

Zum Start arbeitest du direkt: Du baust, `npm run pruefen` prüft, du pushst,
Coolify rollt aus. Abgesichert ist das durch die Prüfungen, gesperrte Module
und das Backup mit Restore-Test. Das reicht, solange eine Person baut und
die Plattform kein Geschäft trägt, das bei einer Störung stillsteht.

Wird die Plattform wichtiger, kommen mehr Menschen dazu oder hängen Abläufe
daran, lohnen sich die folgenden Stufen. Claude weist darauf hin, wenn es
Anzeichen dafür sieht. Du entscheidest, ob und wann. Jede umgesetzte Stufe
steht mit Datum unter „Entscheidungen“ in `docs/plattform.md`.

| Stufe | Wann sinnvoll | Was sich ändert |
|---|---|---|
| **Automatische Prüfung bei jedem Push** | ab dem ersten Modul, das im Alltag genutzt wird | GitHub Actions führt `npm run pruefen` aus. Ein kaputter Stand fällt auf, bevor er ausgerollt wird. In der Vorlage bereits enthalten, siehe `.github/workflows/` |
| **Ausrollen erst nach grüner Prüfung** | sobald die Plattform täglich gebraucht wird | Coolify rollt nur aus, wenn die Prüfung in GitHub bestanden ist |
| **Automatische Tests** | wenn ein Modul rechnet, Fristen verwaltet oder Geld betrifft | Tests für die wichtigen Abläufe eines Moduls, laufen bei jedem Push mit |
| **Arbeiten mit Branches** | sobald zwei Personen gleichzeitig bauen | Jede Änderung auf einem eigenen Branch, Zusammenführen über einen Pull Request mit Prüfung |
| **Testumgebung vor dem Live-Gang** | bei geschäftskritischen Modulen | Zweite Umgebung in Coolify (eigene Datenbank, eigene Subdomain), in die zuerst ausgerollt wird |
| **Lokal ausprobieren** | wenn du Änderungen sehen willst, bevor sie ausgerollt werden | Plattform auf dem Arbeitsrechner mit Docker starten (unter Windows mit WSL). Nur zum Ausprobieren, nie für echte Daten |
| **Anmeldung mit dem Firmenkonto (Single Sign-On)** | wenn das Team ohnehin z. B. Microsoft 365 nutzt | Anmeldung über Microsoft Entra ID oder einen anderen Anbieter statt E-Mail-Code |
| **Überwachung von außen** | wenn ein Ausfall auffallen muss, bevor jemand anruft | Ein Dienst ruft regelmäßig `/api/health` auf und meldet Ausfälle |
| **Eigene Instanz für Externe** | wenn Kunden oder Partner Module nutzen sollen | Zweite Installation nach demselben Muster: eigene Datenbank, eigenes Backup, eigenes Projekt in Coolify |
| **Begleitung durch Fachleute** | wenn die Plattform geschäftskritisch wird oder die Zeit fehlt | Ein IT-Dienstleister übernimmt Betrieb oder Prüfung. Der einheitliche Aufbau und `docs/plattform.md` erleichtern die Übergabe |
