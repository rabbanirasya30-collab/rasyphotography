import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// base './' + HashRouter + inline JS/CSS => dist/index.html bisa dibuka langsung (klik dua kali).
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  server: { port: 5173, open: false },
});
