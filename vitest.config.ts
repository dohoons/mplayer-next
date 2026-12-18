import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  css: {
    postcss: {
      plugins: [],
    },
  },
  resolve: {
    alias: {
      '@dohoons/mplayer': path.resolve(__dirname, 'packages/core/src/index.ts'),
      '@dohoons/mplayer-react': path.resolve(__dirname, 'packages/react/src/index.ts'),
    },
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    include: ['packages/*/test/**/*.test.{ts,tsx}'],
  },
});
