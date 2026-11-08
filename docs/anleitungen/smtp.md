# Mailversand (SMTP)

Die Plattform schickt Mails, zum Beispiel den Code zum Anmelden und
Einladungen. Dafür braucht sie Zugangsdaten für einen Mailserver (SMTP).
Ohne funktionierenden Mailversand kann sich niemand anmelden.

> **Wichtig bei Hetzner:** Server bei Hetzner Cloud dürfen Mails nur über
> **Port 587** verschicken. Die Ports 25 und 465 sind dort gesperrt. Trag
> deshalb immer **587** ein, auch wenn dein Anbieter 465 empfiehlt.

## Die fünf Angaben

| Feld | Was hineingehört |
|---|---|
| `SMTP_HOST` | Server für den Postausgang, siehe Tabelle |
| `SMTP_PORT` | **587** |
| `SMTP_BENUTZER` | meist die vollständige Mailadresse |
| `SMTP_PASSWORT` | Passwort des Postfachs, bei manchen Anbietern ein eigenes App-Passwort |
| `SMTP_ABSENDER` | die Adresse, von der die Mails kommen, z. B. `plattform@firma.de`. Sie muss zum Postfach passen. |

**Tipp:** Lege ein eigenes Postfach nur für die Plattform an, z. B.
`plattform@firma.de`. Dann hängt der Mailversand nicht am Postfach einer
Person.

## Werte gängiger Anbieter

| Anbieter | `SMTP_HOST` | Benutzer | Worauf achten |
|---|---|---|---|
| **IONOS** | `smtp.ionos.de` | Mailadresse | Postfach-Passwort |
| **Strato** | `smtp.strato.de` | Mailadresse | Postfach-Passwort. Strato nennt für Programme 465, 587 ist für Weiterleitung gedacht. Im Test prüfen. |
| **All-Inkl** | `w0123456.kasserver.com` (dein KAS-Login, **nicht** deine Domain) | Mailadresse | Postfach-Passwort aus dem KAS |
| **Hetzner Webhosting** | `mail.your-server.de` (genau so) | Mailadresse | Postfach-Passwort |
| **GMX** | `mail.gmx.net` | Mailadresse | Zuerst in den GMX-Einstellungen **„POP3- und IMAP-Zugriff erlauben“** einschalten. GMX schaltet das nach längerer Nichtnutzung wieder ab. Mit Zwei-Faktor-Anmeldung: App-Passwort. |
| **WEB.DE** | `smtp.web.de` | Mailadresse | Zuerst in den Einstellungen **POP3/IMAP** einschalten. |
| **T-Online** | `securesmtp.t-online.de` | Mailadresse | Ein **eigenes E-Mail-Passwort** aus dem E-Mail Center, nicht das Passwort für den Telekom-Login |
| **Posteo** | `posteo.de` | Mailadresse | App-Passwort empfohlen |
| **mailbox.org** | `smtp.mailbox.org` | Mailadresse | Mit Zwei-Faktor-Anmeldung: App-Passwort |
| **Google Workspace / Gmail** | `smtp.gmail.com` | Mailadresse | Nur mit **App-Passwort**. Dafür muss die Zwei-Faktor-Anmeldung an sein. Das normale Passwort funktioniert nicht. |
| **Microsoft 365** | `smtp.office365.com` | Mailadresse | Siehe unten: geht nur noch begrenzt |
| **Outlook.com / Hotmail / Live** | – | – | **Nicht geeignet.** Microsoft erlaubt dort keine Anmeldung per Passwort mehr. |

## Microsoft 365: besser einen Versanddienst nehmen

Microsoft schaltet die Anmeldung per Passwort für SMTP **Ende Dezember 2026**
in bestehenden Firmenkonten standardmäßig ab. Ein Admin kann sie noch eine
Weile wieder einschalten, 2027 endet sie ganz. Der Weg, der bleibt (OAuth),
ist für kleine Unternehmen aufwendig.

**Empfehlung:** einen Versanddienst für solche Mails nutzen, mit
Rechenzentrum in der EU. Ihr behaltet eure Microsoft-Postfächer für alles
andere.

| Dienst | `SMTP_HOST` | Benutzer und Passwort | Rechenzentrum |
|---|---|---|---|
| **Brevo** | `smtp-relay.brevo.com` | SMTP-Login und **SMTP-Schlüssel** (nicht der API-Schlüssel), auf der SMTP-Seite im Konto | EU |
| **Mailjet** | `in-v3.mailjet.com` | API Key als Benutzer, Secret Key als Passwort | EU |

Bei beiden bestätigt ihr eure Domain mit zwei, drei DNS-Einträgen (SPF,
DKIM). Claude hilft dabei. Für Mails an wenige Personen reicht meist der
kostenlose Tarif. Vertrag zur Auftragsverarbeitung abschließen
(`docs/datenschutz-checkliste.md`).

Wollt ihr trotzdem Microsoft 365 nutzen: Ein Admin muss für das Postfach
„SMTP AUTH“ einschalten. Das klappt nicht, wenn die
„Sicherheitsstandards“ in Entra aktiv sind.

## Damit Mails ankommen und nicht im Spam landen

Eure Domain braucht Einträge für **SPF**, **DKIM** und **DMARC**. Sie sagen
anderen Mailservern, dass Mails von eurer Domain echt sind. Oft sind sie
schon da. Claude prüft das mit dir.

## Häufige Fehler

- **Port 465 eingetragen:** Auf dem Server bei Hetzner geht dann keine Mail
  raus, obwohl der Test auf deinem Rechner klappt. Immer 587.
- **Normales Passwort statt App-Passwort** bei Google, GMX und anderen mit
  Zwei-Faktor-Anmeldung.
- **GMX/WEB.DE:** Zugriff für Programme nicht eingeschaltet.
- **Absender passt nicht zum Postfach:** Mails werden abgelehnt.
- **All-Inkl:** Domain statt KAS-Login als Server.
- **T-Online:** Login-Passwort statt E-Mail-Passwort.

Quellen: Hilfeseiten der Anbieter, Stand November 2026. Anbieter ändern
ihre Einstellungen gelegentlich. Klappt etwas nicht, prüft Claude die
aktuelle Hilfeseite.
