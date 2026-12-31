import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { App } from './app';
import { Fehlermeldung } from './ui/grundlagen';
import './ui/stil.css';
// Thema des Unternehmens (Schriften, Formen, Navigation); Farben kommen aus dem Profil.
import '../../../gestaltung/thema.css';

// Eine einzige Route: Die Seiten verteilt App mit <Routes>. createBrowserRouter statt <BrowserRouter>, weil nur
// damit die Warnung vor ungespeicherten Änderungen einen Seitenwechsel anhalten kann (ui/ungespeichert.tsx).
const router = createBrowserRouter([
  {
    path: '*',
    element: <App />,
    errorElement: <Fehlermeldung fehler="Diese Seite konnte nicht angezeigt werden." erneut={() => window.location.reload()} />,
  },
]);

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
