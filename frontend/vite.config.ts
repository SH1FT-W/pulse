import { readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

// Version aus manifest.json – dieselbe, die HA für die Integration anzeigt
const manifest: unknown = JSON.parse(
  readFileSync(
    path.resolve(import.meta.dirname, '../custom_components/pulse/manifest.json'),
    'utf8'
  )
);
const version = String(Reflect.get(Object(manifest), 'version') ?? '');

// Two self-contained ES modules built straight into the integration: the panel, and with `--mode card` the
// dashboard card (small, loaded on every dashboard; the second build keeps the panel in www)
export default defineConfig(({ mode }) => ({
  define: {
    __PULSE_VERSION__: JSON.stringify(version),
  },
  build: {
    outDir: path.resolve(import.meta.dirname, '../custom_components/pulse/www'),
    emptyOutDir: mode !== 'card',
    sourcemap: false,
    lib: {
      entry:
        mode === 'card'
          ? { 'pulse-card': path.resolve(import.meta.dirname, 'src/pulse-card.ts') }
          : { 'pulse-panel': path.resolve(import.meta.dirname, 'src/pulse-panel.ts') },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  test: {
    environment: 'node',
  },
}));
