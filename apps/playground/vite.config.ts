import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  base: './',
  plugins: [react()],
  css: {
    postcss: {
      plugins: [],
    },
  },
  resolve: {
    alias: {
      '@dohoons/mplayer/styles.css': path.resolve(__dirname, '../../packages/core/src/themes/all.css'),
      '@dohoons/mplayer': path.resolve(__dirname, '../../packages/core/src/index.ts'),
      '@dohoons/mplayer-react': path.resolve(__dirname, '../../packages/react/src/index.ts'),
    },
  },
});
