# GitHub-App in Coolify (Rückfallebene)

Normalerweise verbindet Claude Coolify per **Deploy Key** mit deinem Repo:
ohne Klicken, nur mit Leserechten. Diese Anleitung brauchst du nur, wenn
das nicht klappt, etwa wenn das automatische Ausrollen nach einem Push
ausbleibt.

> Die Oberfläche von Coolify und GitHub ändert sich gelegentlich. Heißt
> etwas anders als hier beschrieben, frag Claude.

## Schritte

1. In Coolify **Sources** → **+ Add** → **GitHub App**.
2. Namen vergeben, z. B. „plattform“. Gehört das Repo einer Organisation,
   deren Namen eintragen.
3. Als Adresse die Domain von Coolify wählen (`https://coolify.firma.de`),
   nicht die IP-Adresse. Sonst erreichen die Nachrichten von GitHub
   Coolify nicht.
4. **Register with GitHub** (bzw. „Automated installation“). Du landest bei
   GitHub. Dort die App anlegen.
5. **Install repositories**: **Only select repositories** wählen und nur
   dein Plattform-Repo auswählen.
6. Zurück in Coolify: Die Quelle steht jetzt in der Liste.
7. Claude im Chat Bescheid geben. Claude stellt die Plattform dann auf die
   GitHub-App um.
