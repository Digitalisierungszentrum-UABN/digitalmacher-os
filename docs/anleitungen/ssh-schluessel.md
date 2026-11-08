# SSH-Schlüssel anlegen

Mit einem SSH-Schlüssel meldest du dich später am Server an, ganz ohne
Passwort. Er besteht aus zwei Teilen:

| Teil | Wo er liegt | Darf weitergegeben werden? |
|---|---|---|
| **privater Schlüssel** | nur auf diesem Rechner | **nie**, an niemanden |
| **öffentlicher Schlüssel** | wird beim Server hinterlegt | ja, er ist kein Geheimnis |

## So geht es

1. Im Assistenten eine **Passphrase** ausdenken und zweimal eingeben.
2. **Schlüssel anlegen** klicken.
3. Die Passphrase im **Passwort-Manager** ablegen, Eintrag z. B.
   „SSH-Schlüssel Arbeitsrechner“.

## Tipps zur Passphrase

- Mindestens 10 Zeichen, besser ein Satz aus mehreren Wörtern, z. B.
  „Kaffee-Tasse-Montag-Regen-42“.
- Nicht dasselbe wie andere Passwörter.
- Sie schützt den Schlüssel, falls der Rechner verloren geht oder
  gestohlen wird.

## Gut zu wissen

- Gibt es auf dem Rechner schon einen Schlüssel, wird er **nicht**
  überschrieben. Dann wird der vorhandene genutzt.
- Neuer Rechner: Entweder den Schlüssel sicher übertragen oder einen neuen
  anlegen und beim Server hinterlegen lassen. Claude hilft dabei.
