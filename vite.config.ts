import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    cacheDir: 'node_modules/.vite-bionova',
    server: {
      fs: { deny: ['**/.env*', '**/*ACCOUNTS*.md', '**/full-backups/**', '**/assets/aistudio/**', '**/*.psd', '**/data/*.json', '**/data/*.tmp', '**/*.sqlite*', '**/question-backups/**', '**/backend/**', '**/server.ts', '**/src/data/training.ts', '**/public/assets/docs/**'] },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR === 'true' ? false : { port: Number(process.env.PORT || 3000) + 100 },
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
