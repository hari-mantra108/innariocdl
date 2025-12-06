import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  return {
    plugins: [react()],
    define: {
      // Questo permette al codice di leggere process.env.API_KEY anche se usiamo Vite
      'process.env.API_KEY': JSON.stringify(env.API_KEY),
    },
    build: {
      outDir: 'dist',
      target: 'esnext', // Necessario per PDF.js
    },
    esbuild: {
        target: 'esnext' // Necessario per top-level await usato da PDF.js
    }
  };
});