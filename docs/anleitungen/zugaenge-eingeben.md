# Zugänge sicher eingeben

Schlüssel, Tokens und Passwörter („Zugänge“) liegen auf deinem Rechner in
einer Datei **außerhalb** deines Repos:

| System | Ort |
|---|---|
| Windows | `C:\Users\<dein-name>\.config\digitalmacher-os\zugaenge.env` |
| Mac | `/Users/<dein-name>/.config/digitalmacher-os/zugaenge.env` |

So kann die Datei nie versehentlich ins Git geraten. Claude darf sie nicht
lesen. Skripte holen sich die Werte selbst und zeigen sie nie an.

## Der Weg: im Assistenten

Der Assistent zeigt rechts neben dem Chat ein Feld
für jeden Zugang, den Claude gerade braucht. Wert einfügen, **Speichern**
klicken, fertig. Die Eingabe erscheint nur als Punkte und wird nur auf
deinem Rechner gespeichert. Claude sieht sie nicht. Sag Claude danach im
Chat: „Ist eingetragen.“

Läuft der Assistent nicht, starte ihn (Claude hilft dabei). Nur wenn das
nicht geht, gibt es die Rückfallebene über das Terminal:

## 1. Terminal öffnen

Nicht im Chat mit Claude, sondern im Terminal. In der **Claude-Desktop-App**:
Schaltfläche **Terminal** oben in der Sitzung oder **Strg + ö** (die Taste
links neben der 1). Es öffnet sich unten im selben Fenster, schon im Ordner
deines Repos.

> **Was Claude sieht:** Claude kann mitlesen, was im Terminal steht, also
> deine Befehle und die Antworten der Skripte. Deshalb fragen die Skripte
> Geheimnisse **verdeckt** ab (es erscheinen nur Sternchen) und zeigen
> nie einen Wert an. Was du verdeckt eingibst, sieht Claude nicht.
>
> Nicht mit `!` im Chat: Dann landet der ganze Befehl samt Ausgabe im
> Gespräch.

## 2. Wert eintragen

Claude sagt dir den Namen, zum Beispiel `HETZNER_TOKEN`. Im Terminal:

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
Coolify), kopierst du im Assistenten mit **in Zwischenablage kopieren**.
Angezeigt werden sie dabei nicht. Ohne Assistent geht es im Terminal:

```
npm run zugang -- kopieren COOLIFY_ADMIN_PASSWORT
```

Dann im Passwort-Manager einfügen (Strg + V bzw. Cmd + V). Danach etwas
anderes kopieren, damit das Passwort nicht in der Zwischenablage bleibt.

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
