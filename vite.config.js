import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.js'),
        'ui/index': resolve(import.meta.dirname, 'src/ui/index.js'),
        'documento/index': resolve(import.meta.dirname, 'src/documento/index.js'),
        'formularios/index': resolve(import.meta.dirname, 'src/formularios/index.js'),
        'layouts/index': resolve(import.meta.dirname, 'src/layouts/index.js'),
        'overlays/index': resolve(import.meta.dirname, 'src/overlays/index.js'),
        'actividades/index': resolve(import.meta.dirname, 'src/actividades/index.js'),
        'consola/index': resolve(import.meta.dirname, 'src/consola/index.js'),
        'firebase/index': resolve(import.meta.dirname, 'src/firebase/index.js'),
        'seguridad/index': resolve(import.meta.dirname, 'src/seguridad/index.js'),
        'iconos/index': resolve(import.meta.dirname, 'src/iconos/index.js'),
        'utilidades/index': resolve(import.meta.dirname, 'src/utilidades/index.js'),
        'utils/index': resolve(import.meta.dirname, 'src/utils/index.js'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: [/^firebase(\/.*)?$/],
    },
    cssCodeSplit: false,
    emptyOutDir: true,
  },
});