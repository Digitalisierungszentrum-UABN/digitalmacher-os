# DNS-Einträge von Hand anlegen

Damit deine Plattform unter deiner Domain erreichbar ist, braucht es zwei
Einträge im DNS. Liegt deine Domain bei Hetzner, legt Claude sie für dich
an. Sonst machst du das bei deinem Anbieter (z. B. IONOS, Strato, INWX,
all-inkl, United Domains) oder lässt es von der Agentur machen, die deine
Domain betreut.

## Was du brauchst

- Zugang zur Verwaltung deiner Domain beim Anbieter
- Die IP-Adresse deines Servers. Claude sagt sie dir.

## Die zwei Einträge

| Name (Host) | Typ | Wert | TTL |
|---|---|---|---|
| `plattform` | A | IP-Adresse des Servers | 3600 oder Standard |
| `coolify` | A | IP-Adresse des Servers | 3600 oder Standard |

Die Namen sind Vorschläge. Nimm die, die du mit Claude festgelegt hast.

## So geht es meist

1. Beim Anbieter anmelden, die Domain auswählen.
2. Den Bereich **DNS** bzw. **DNS-Einstellungen** öffnen.
3. **Eintrag hinzufügen**: Typ **A**, Name (Host) `plattform`, Wert die
   IP-Adresse. Speichern.
4. Dasselbe für `coolify`.
5. Gibt es schon einen Eintrag mit diesem Namen, diesen ändern statt einen
   zweiten anzulegen.

Hat der Server auch eine IPv6-Adresse, kannst du zusätzlich je einen
Eintrag vom Typ **AAAA** mit der IPv6-Adresse anlegen.

## Prüfen

Bis ein neuer Eintrag überall bekannt ist, vergehen meist einige Minuten,
selten bis zu einigen Stunden. Das ist kein Fehler. Claude prüft für dich,
ob der Eintrag schon wirkt.

## Wenn die Domain bei einer Agentur liegt

Schick der Agentur die Tabelle oben mit der IP-Adresse. Mehr braucht sie
nicht. Plane ein paar Tage Wartezeit ein.
