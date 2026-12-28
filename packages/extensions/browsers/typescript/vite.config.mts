import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const ENTRY = process.env.ENTRY ?? 'ui';
const ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUT = resolve(ROOT, '.build');

const lib = (entry: string, name: string) => ({
  build: {
    outDir: resolve(OUT, ENTRY),
    emptyOutDir: true,
    publicDir: false,
    lib: { entry: resolve(ROOT, entry), formats: ['iife' as const], name },
    rollupOptions: { output: { entryFileNames: 'index.js' } },
  },
});

export default defineConfig(() => {
  if (ENTRY === 'background') {
    return lib('src/background/index.ts', 'BrowserverlessCompanionBackground');
  }
  return {
    build: {
      outDir: resolve(OUT, 'ui'),
      emptyOutDir: true,
      rollupOptions: {
        input: {
          options: resolve(ROOT, 'options.html'),
          popup: resolve(ROOT, 'popup.html'),
        },
      },
    },
  };
});
