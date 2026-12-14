import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node22',
  platform: 'node',
  clean: true,
  sourcemap: true,
  // Bundle the workspace package (whose entry points at TypeScript sources)
  // so the emitted dist/ is self-contained and runnable with plain Node.
  noExternal: ['@annotool/core'],
});
