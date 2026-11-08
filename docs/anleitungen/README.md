# Anleitungen

Kurze Anleitungen für die Handgriffe, die du selbst machst. Alles andere
richtet Claude für dich ein. Claude sagt dir, wann welche Anleitung dran ist.

> Bilder und kurze Videos folgen nach der Erprobung.

| Anleitung | Wann |
|---|---|
| [Zugänge sicher eingeben](zugaenge-eingeben.md) | jedes Mal, wenn ein Schlüssel, Token oder Passwort gebraucht wird |
| [Token bei Hetzner erzeugen](hetzner-token.md) | wenn Claude Server und Backup-Speicher bei Hetzner für dich anlegen soll |
| [Coolify: Domain, API und Token](coolify-api-token.md) | nach der Installation von Coolify |
| [DNS-Einträge von Hand anlegen](dns-von-hand.md) | wenn deine Domain nicht bei Hetzner liegt |
| [GitHub-App in Coolify](github-app.md) | nur, wenn der Weg über den Deploy Key nicht klappt |

## Die wichtigste Regel

**Geheimnisse gehören nie in den Chat.** Schlüssel, Tokens und Passwörter
gibst du nur in deinem eigenen Terminal ein. Claude liest sie dort nicht
mit. Skripte holen sie sich selbst und zeigen sie nie an.

Ist dir doch einmal ein Geheimnis in den Chat gerutscht: beim Anbieter
sofort einen neuen Schlüssel erzeugen und den alten löschen. Dann den neuen
im eigenen Terminal eintragen.
