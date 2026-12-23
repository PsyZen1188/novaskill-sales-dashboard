import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Относительные пути ассетов — дистрибутив работает и в корне домена,
  // и в подпадке (GitHub Pages /project/, превью, file://).
  base: './',
  server: {
    port: 5173,
    host: true,
    watch: {
      // Временные файлы атомарной записи (при правках) роняют watcher на Windows
      // с EBUSY — игнорируем их, чтобы dev-сервер не падал при каждом изменении.
      ignored: ['**/.*.tmpdir/**', '**/*.tmp', '**/.git/**'],
    },
  },
});