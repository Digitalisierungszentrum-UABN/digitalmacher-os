# Zugänge sicher eingeben

Schlüssel, Tokens und Passwörter („Zugänge“) liegen auf deinem Rechner in
einer Datei **außerhalb** deines Repos:

| System | Ort |
|---|---|
| Windows | `C:\Users\<dein-name>\.config\digitalmacher-os\zugaenge.env` |
| Mac | `/Users/<dein-name>/.config/digitalmacher-os/zugaenge.env` |

So kann die Datei nie versehentlich ins Git geraten. Claude darf sie nicht
lesen. Skripte holen sich die Werte selbst und zeigen sie nie an.

## 1. Eigenes Terminal öffnen

Nicht im Chat mit Claude, sondern in einem eigenen Terminal:

- **VS Code:** Menü „Terminal“ → „Neues Terminal“ (oder Strg + ö bzw. Strg + `)
- **Claude-Desktop-App:** Schaltfläche „Terminal“
- **Mac:** Programm „Terminal“, dann `cd` in den Ordner deines Repos
- **Windows:** „Terminal“ bzw. „PowerShell“, dann `cd` in den Ordner deines Repos

> Warum nicht mit `!` im Chat? Was ein Befehl mit `!` ausgibt, landet im
> Gespräch mit Claude. Für Geheimnisse ist das der falsche Weg.

## 2. Wert eintragen

Claude sagt dir den Namen, zum Beispiel `HETZNER_TOKEN`. Im eigenen Terminal:

```
npm run zugang -- setzen HETZNER_TOKEN
```

Dann den Wert einfügen (Windows: Rechtsklick oder Strg + V, Mac: Cmd + V)
und Enter drücken. Statt des Werts erscheinen Sternchen. Danach steht dort
z. B. „HETZNER_TOKEN gespeichert (64 Zeichen)“.

Sag Claude im Chat nur: „Ist eingetragen.“

## 3. Im Passwort-Manager ablegen

Jeden Zugang zusätzlich im Passwort-Manager des Unternehmens speichern. Die
Datei auf dem Rechner ist kein Ersatz dafür: Geht der Rechner kaputt, ist
sie weg.

Werte, die Claude für dich erzeugt hat (z. B. das Admin-Passwort für
Coolify), zeigst du dir im eigenen Terminal an:

```
npm run zugang -- zeigen COOLIFY_ADMIN_PASSWORT
```

In den Passwort-Manager kopieren, danach das Terminalfenster leeren
(`cls` unter Windows, `clear` auf dem Mac).

## Weitere Befehle

| Befehl | Was er tut |
|---|---|
| `npm run zugang -- liste` | zeigt, welche Zugänge eingetragen sind (ohne Werte). Darf auch Claude ausführen. |
| `npm run zugang -- entfernen <NAME>` | löscht einen Zugang |
| `npm run zugang -- ort` | zeigt, wo die Datei liegt |

## Wenn etwas schiefgeht

- **Ein Geheimnis ist im Chat gelandet:** beim Anbieter sofort einen neuen
  Schlüssel erzeugen, den alten löschen, den neuen eintragen.
- **Neuer Rechner:** Zugänge aus dem Passwort-Manager neu eintragen.
- **Wie gut ist der Schutz?** Claude ist so eingestellt, dass es die Datei
  nicht liest, und eine Prüfung blockiert Versuche. Unter Windows ist das
  aber keine unüberwindbare Grenze. Deshalb gilt zusätzlich: Schlüssel mit
  kurzer Laufzeit und nur den nötigen Rechten anlegen und nach der
  Einrichtung löschen, wo es geht.
