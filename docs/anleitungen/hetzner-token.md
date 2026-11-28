# Token bei Hetzner erzeugen

Mit diesem Token legt Claude bei Hetzner für dich an: Server, SSH-Schlüssel,
Firewall, Backup-Speicher (Storage Box) und, falls deine Domain bei Hetzner
liegt, die DNS-Einträge. Ohne Token geht das auch per Klick, dann führt dich
Claude durch die Oberfläche.

> Die Oberfläche von Hetzner ändert sich gelegentlich. Heißt etwas anders
> als hier beschrieben, frag Claude.

## Vorher

- Konto bei Hetzner angelegt, auf das Unternehmen
- Zahlungsmittel hinterlegt. Neukunden müssen sich manchmal zusätzlich
  ausweisen. Das kann ein bis zwei Tage dauern, also früh erledigen.

## Schritte

1. In der **Hetzner Console** anmelden.
2. Ein **Projekt** anlegen, z. B. „Plattform“. Ein eigenes Projekt hält die
   Plattform getrennt von anderem, und das Token gilt nur dafür.
3. Im Projekt links **Security** → Reiter **API Tokens** →
   **Generate API token**.
4. Beschreibung: z. B. „Einrichtung Plattform“. Rechte: **Read & Write**.
5. Das Token wird **nur einmal** angezeigt. Kopieren.
6. Unten im Feld **HETZNER_TOKEN** einfügen und **Speichern** klicken.
   Läuft der Assistent nicht, geht es auch im Terminal (siehe
   [Zugänge sicher eingeben](zugaenge-eingeben.md)).

7. Zusätzlich im Passwort-Manager ablegen.
8. Claude im Chat sagen: „Hetzner-Token ist eingetragen.“

## Nach der Einrichtung

Das Token wird danach nur noch selten gebraucht. Du kannst es in der Hetzner
Console löschen und bei Bedarf ein neues erzeugen. Claude erinnert dich
daran.
