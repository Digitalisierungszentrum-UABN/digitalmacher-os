import { MODULE } from './module';
import { Karte, Hinweis, Knopf, Leerzustand, Raster, Seite, Stapel, Text } from './ui';
import { useProfil, useSitzung } from './ui/kontext';

export function Startseite() {
  const sitzung = useSitzung();
  const profil = useProfil();
  const sie = profil.ansprache.form === 'Sie';
  const meineModule = MODULE.filter((m) => sitzung.module.includes(m.manifest.id));
  const vorname = sitzung.name?.split(' ')[0];
  const profilFehlt = profil.identitaet.name === 'Unsere Plattform';

  return (
    <Seite
      titel={vorname && !sie ? `Hallo ${vorname}` : 'Willkommen'}
      beschreibung={
        profil.plattform.zweck ??
        (sie ? 'Hier finden Sie alle Werkzeuge, die für Sie freigegeben sind.' : 'Hier findest du alle Werkzeuge, die für dich freigegeben sind.')
      }
    >
      <Stapel>
        {sitzung.rolle === 'admin' && profilFehlt ? (
          <Hinweis ton="warnung" titel="Das Profil ist noch leer">
            <p>
              Name, Logo und Farben fehlen noch. Im Admin unter „Profil“ eintragen, oder in Claude Code mit <code>/profil</code> aus der Website
              einlesen lassen.
            </p>
          </Hinweis>
        ) : null}
        {meineModule.length === 0 ? (
          <Leerzustand
            icon="paket"
            titel="Noch keine Werkzeuge"
            text={
              sitzung.rolle === 'admin'
                ? 'Hier erscheinen die Module eurer Plattform. Das erste Modul entsteht in Claude Code mit /neues-modul.'
                : sie
                  ? 'Für Sie ist noch kein Werkzeug freigegeben. Bitte wenden Sie sich an einen Admin.'
                  : 'Für dich ist noch kein Werkzeug freigegeben. Wende dich an einen Admin.'
            }
            aktion={sitzung.rolle === 'admin' ? <Knopf zu="/admin">Zum Admin</Knopf> : undefined}
          />
        ) : (
          <Raster>
            {meineModule.map((m) => (
              <Karte key={m.manifest.id} titel={m.manifest.name} icon={m.manifest.icon} zu={`/${m.manifest.id}`}>
                <Text leise>{m.manifest.beschreibung}</Text>
              </Karte>
            ))}
          </Raster>
        )}
      </Stapel>
    </Seite>
  );
}
