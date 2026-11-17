import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './app';
import './ui/stil.css';
// Thema des Unternehmens (Schriften, Formen, Navigation); Farben kommen aus dem Profil.
import '../../../gestaltung/thema.css';

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
