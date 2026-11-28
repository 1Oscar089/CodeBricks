import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.js'),
        'components/index': resolve(import.meta.dirname, 'src/components/index.js'),
        'utils/index': resolve(import.meta.dirname, 'src/utils/index.js'),
      },
      formats: ['es'],
      fileName: (format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'codebricks.css';
          return assetInfo.name;
        },
      },
    },
    cssCodeSplit: false,
    emptyOutDir: true,
  },
});