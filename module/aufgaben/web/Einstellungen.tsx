import { useState, useEffect } from 'react';
import { Fehlermeldung, Formular, Laden, Text, Textfeld, useModulEinstellungen } from '@kern/ui';

// Admin-Reiter „Aufgaben“ (adminReiter im Manifest). Gespeichert wird über den Kern.
export default function AufgabenEinstellungen() {
  const { einstellungen, speichern, laedt, fehler } = useModulEinstellungen('aufgaben', { erledigteTage: 14 });
  const [tage, setTage] = useState('14');

  useEffect(() => setTage(String(einstellungen.erledigteTage)), [einstellungen.erledigteTage]);

  if (laedt) return <Laden />;
  if (fehler) return <Fehlermeldung fehler={fehler} />;

  return (
    <Formular
      onSpeichern={async () => {
        const zahl = Number(tage);
        if (!Number.isInteger(zahl) || zahl < 0 || zahl > 365) throw new Error('Bitte eine ganze Zahl von 0 bis 365 eingeben.');
        await speichern({ erledigteTage: zahl });
      }}
    >
      <Text leise>Einstellungen für das Modul Aufgaben. Sie gelten für alle im Team.</Text>
      <Textfeld
        label="Erledigte Aufgaben anzeigen"
        typ="number"
        wert={tage}
        onAendern={setTage}
        hilfe="So viele Tage bleiben erledigte Aufgaben in der Liste. 0 blendet sie sofort aus."
      />
    </Formular>
  );
}
