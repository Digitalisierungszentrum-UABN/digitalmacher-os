# Checkliste Datenschutz für den Betrieb

Diese Liste hilft dir, an die wichtigen Punkte zu denken. Sie ist keine
Rechtsberatung. Im Zweifel ziehst du deine Datenschutzbeauftragte oder deinen
Datenschutzbeauftragten hinzu. Das Datum der Durchsicht steht in
`docs/plattform.md` (Pflichtpunkt U4).

## Verträge zur Auftragsverarbeitung

Mit jedem Anbieter, der personenbezogene Daten für dich verarbeitet,
brauchst du einen Vertrag zur Auftragsverarbeitung (AV-Vertrag). Die meisten
Anbieter stellen ihn im Kundenkonto bereit.

- [ ] Server (Mietserver-Anbieter, Pflichtpunkt K5). Bei Hetzner kommt der
      Vertrag nicht von selbst zustande: im Kundenkonto unter
      `accounts.hetzner.com/account/dpa` abschließen.
- [ ] Backup-Ziel (z. B. Speicherplatz bei einem Anbieter)
- [ ] Mailversand (SMTP-Anbieter)
- [ ] KI-Anbieter, falls ein Modul personenbezogene Daten an eine KI schickt
- [ ] Domain- und DNS-Anbieter (meist ohne personenbezogene Daten, trotzdem prüfen)

## Verzeichnis und Information

- [ ] Plattform und jedes Modul mit personenbezogenen Daten im Verzeichnis
      der Verarbeitungstätigkeiten eintragen
- [ ] Beschäftigte informieren, welche Daten die Plattform über sie
      speichert (Anmeldung, Freigaben, Daten in Modulen)
- [ ] Datenschutzerklärung verlinken, falls Externe Zugang bekommen

## Speicherort und Zugriff

- [ ] Server und Backup in Deutschland oder der EU
- [ ] Zugänge nur für Personen, die sie brauchen (Freigaben im Admin)
- [ ] Zugang ausgeschiedener Beschäftigter sofort sperren

## Löschfristen

- [ ] Für jedes Modul mit personenbezogenen Daten festlegen, wie lange sie
      aufbewahrt werden
- [ ] Bedenken: Daten bleiben auch im Backup bis zum Ende der Aufbewahrung
      des Backups erhalten

## Beschäftigte und Mitbestimmung

- [ ] Werkzeuge, die Arbeit oder Verhalten von Beschäftigten erfassen
      (z. B. Zeiterfassung, Aufgaben mit Bearbeitungszeiten), können
      **mitbestimmungspflichtig** sein. Gibt es einen Betriebsrat, vor dem
      Einsatz einbeziehen.
- [ ] Bei KI-Modulen, die Texte über Personen erzeugen oder bewerten,
      besonders sorgfältig prüfen, was sie dürfen.

## KI in Modulen

- [ ] Klären, welche Daten ein Modul an einen KI-Anbieter schickt
- [ ] Bei Bedarf einen Anbieter mit Verarbeitung in der EU oder ein
      lokal betriebenes Modell wählen
- [ ] Ergebnisse der KI vor der Verwendung durch einen Menschen prüfen lassen
