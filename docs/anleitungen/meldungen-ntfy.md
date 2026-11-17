# Meldungen aufs Handy (ntfy)

Fällt ein Backup aus oder findet der Server eine Sicherheitslücke, bekommst
du eine Meldung aufs Handy. Dafür nutzt die Plattform **ntfy**, einen
einfachen Dienst für Benachrichtigungen. Ein Konto brauchst du dafür nicht.

## So geht es

1. Die App **ntfy** auf dem Handy installieren (App Store bzw. Google Play).
2. Mit Claude einen **Namen für dein Thema** festlegen, z. B.
   `plattform-musterfirma-7k3q9`. Er sollte schwer zu erraten sein, denn
   wer den Namen kennt, kann die Meldungen mitlesen.
3. In der App **Thema abonnieren** und genau diesen Namen eintragen.
4. Claude trägt die Adresse beim Server ein, z. B.
   `https://ntfy.sh/plattform-musterfirma-7k3q9`.
5. Claude schickt eine **Testmeldung** („Hallo von deiner Plattform“).
   Sag Bescheid, ob sie angekommen ist.
6. Ist der Server abgesichert, meldet er sich einmal selbst („Ich bin
   abgesichert“). Danach hörst du nur von ihm, wenn etwas nicht stimmt.

## Gut zu wissen

- Die Meldungen enthalten keine Passwörter oder Kundendaten, nur Hinweise
  wie „Backup fehlgeschlagen“.
- Mehrere Personen können dasselbe Thema abonnieren, z. B. du und deine
  Vertretung.
- Wer keinen öffentlichen Dienst nutzen will, kann ntfy auch selbst
  betreiben. Das ist ein späterer Ausbau.
