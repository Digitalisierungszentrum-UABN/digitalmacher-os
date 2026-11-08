# Server im Haus

Für Unternehmen, die die Plattform auf einem eigenen Server im Firmennetz
betreiben wollen. Die Empfehlung für Einsteiger bleibt der Mietserver, weil
dafür keine Netzwerktechnik im Haus nötig ist.

## Grundsätze

- **Nur Linux (Ubuntu LTS)**, in der Version, die der server-starter
  unterstützt. Keine zusätzlichen Lizenzkosten. Wer im Haus Windows-Server
  betreibt, sichert die Plattform mit der eigenen IT nach deren Vorgaben ab.
- **Von außen nur per VPN.** Keine Portfreigabe ins Internet, auch nicht für
  80 und 443 (Pflichtpunkt K4).
- **Beim Aufsetzen muss jemand dabei sein, der Router und Firewall
  verwaltet.**

## Zugang per VPN

Wer von außen (Homeoffice, unterwegs) auf die Plattform will, verbindet sich
zuerst per VPN mit dem Firmennetz. Gibt es schon ein VPN, wird es genutzt.
Gibt es keins, beschreibt der server-starter den Baustein „Zugang“ (VPN für
Admins). Die Entscheidung steht in `docs/plattform.md`.

Prüfung von außen, ohne VPN: Die Plattform ist **nicht** erreichbar. Mit
VPN: Sie ist erreichbar.

## Zertifikat per DNS-Prüfung

Ohne Portfreigabe kann Let's Encrypt den Server nicht von außen erreichen.
Das Zertifikat wird deshalb per **DNS-Prüfung** ausgestellt: Coolify (bzw.
dessen Proxy) legt dafür kurz einen Eintrag beim DNS-Anbieter an.

Dafür braucht es:

- einen DNS-Anbieter mit Schnittstelle (API), den der Proxy von Coolify
  unterstützt
- ein API-Token beim DNS-Anbieter mit möglichst wenigen Rechten (nur DNS
  der einen Domain). Das Token trägt die Person selbst in Coolify ein.

Die genauen Einstellungen holt Claude aus der aktuellen Doku von Coolify
und des DNS-Anbieters.

## Name im Firmennetz

Damit `plattform.firma.de` im Firmennetz auf den Server zeigt, braucht es
einen Eintrag im internen DNS (Router oder Server der IT), oder der
öffentliche DNS-Eintrag zeigt auf die interne Adresse. Mit der IT klären.

## Backup

Gerade beim Server im Haus muss das Backup **außer Haus** gehen
(`docs/backup.md`). Ein Backup im selben Gebäude hilft nicht bei Brand oder
Verschlüsselungstrojaner.

## Hardware und Strom

Sache des Unternehmens: USV gegen Stromausfall, Plattenausfall (RAID ist
kein Backup), Ersatz bei Defekt. In `docs/plattform.md` festhalten, wer
zuständig ist.
