# Anleitungen

Kurze Anleitungen für die Handgriffe, die du selbst machst. Alles andere
richtet Claude für dich ein. Claude sagt dir, wann welche Anleitung dran ist.

> Bilder und kurze Videos folgen nach der Erprobung.

| Anleitung | Wann |
|---|---|
| [Willkommen: Was du brauchst](was-du-brauchst.md) | ganz am Anfang, zeigt der Assistent beim Start |
| [Zugänge sicher eingeben](zugaenge-eingeben.md) | jedes Mal, wenn ein Schlüssel, Token oder Passwort gebraucht wird |
| [Token bei Hetzner erzeugen](hetzner-token.md) | wenn Claude Server und Backup-Speicher bei Hetzner für dich anlegen soll |
| [Mailversand (SMTP)](smtp.md) | beim Eintragen des Mailversands, mit Werten gängiger Anbieter |
| [SSH-Schlüssel anlegen](ssh-schluessel.md) | wenn es auf dem Rechner noch keinen gibt |
| [Meldungen aufs Handy (ntfy)](meldungen-ntfy.md) | vor dem Absichern des Servers |
| [Server absichern](server-absichern.md) | während der Server abgesichert wird, mit Test des Notzugangs |
| [DNS-Einträge von Hand anlegen](dns-von-hand.md) | wenn deine Domain nicht bei Hetzner liegt |
| [Coolify: Domain, API und Token](coolify-api-token.md) | nach der Installation von Coolify |
| [Plattform einrichten und ausrollen](plattform-ausrollen.md) | während Claude die Plattform einrichtet, mit erster Anmeldung |
| [Backup einrichten](backup.md) | beim Backup, vor allem: Passphrase sichern |
| [GitHub-App in Coolify](github-app.md) | nur, wenn der Weg über den Deploy Key nicht klappt |

Alle Anleitungen erscheinen während der Einrichtung auch im
Einrichtungs-Assistenten neben dem Chat.

## Die wichtigste Regel

**Geheimnisse gehören nie in den Chat.** Schlüssel, Tokens und Passwörter
gibst du im Einrichtungs-Assistenten ein (verdeckte Felder), notfalls im
Terminal mit `npm run zugang -- setzen <NAME>`. Claude sieht sie nicht.
Skripte holen sie sich selbst und zeigen sie nie an.

Ist dir doch einmal ein Geheimnis in den Chat gerutscht: beim Anbieter
sofort einen neuen Schlüssel erzeugen und den alten löschen. Dann den neuen
im eigenen Terminal eintragen.
