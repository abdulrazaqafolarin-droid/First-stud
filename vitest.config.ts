import { defineConfig } from 'vitest/config';
import path from 'node:path';

const alias = {
  '@data': path.resolve(process.cwd(), 'src/data'),
  '@lib': path.resolve(process.cwd(), 'src/lib'),
  '@components': path.resolve(process.cwd(), 'src/components'),
  '@layouts': path.resolve(process.cwd(), 'src/layouts'),
  '~': path.resolve(process.cwd(), 'src'),
};

export default defineConfig({
  resolve: { alias },
  test: {
    globals: true,
    environment: 'jsdom',
    testTimeout: 60000,
    include: ['tests/**/*.{test,spec}.{ts,tsx,mjs}'],
    exclude: ['node_modules', 'dist'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/lib/**', 'src/data/**', 'src/components/**'],
      exclude: ['**/*.d.ts', '**/*.astro'],
    },
  },
});
