import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const pfad = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@kern/ui': pfad('./src/ui/index.ts'),
      '@kern/vertrag': pfad('../vertrag/index.js'),
    },
  },
  server: {
    // Nur für wer lokal ausprobieren will (docs/professionalisieren.md). Die Plattform läuft auf dem Server.
    fs: { allow: [pfad('../..')] },
    proxy: { '/api': process.env.API_INTERN_ADRESSE ?? 'http://localhost:3001' },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
  },
});
