import { useEffect, useState } from 'react';
import { Fehlermeldung, Formular, Haken, Laden, useModulEinstellungen } from '@kern/ui';

// Admin-Reiter des Moduls (adminReiter im Manifest). Ohne Einstellungen: Datei löschen und adminReiter entfernen.
export default function VorlageEinstellungen() {
  const { einstellungen, speichern, laedt, fehler } = useModulEinstellungen('vorlage', { beispiel: true });
  const [beispiel, setBeispiel] = useState(true);

  useEffect(() => setBeispiel(einstellungen.beispiel), [einstellungen.beispiel]);

  if (laedt) return <Laden />;
  if (fehler) return <Fehlermeldung fehler={fehler} />;

  return (
    <Formular onSpeichern={() => speichern({ beispiel })}>
      <Haken label="Beispiel-Einstellung" wert={beispiel} onAendern={setBeispiel} hilfe="Erklärt in einem Satz, was die Einstellung bewirkt." />
    </Formular>
  );
}
