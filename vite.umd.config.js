import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.js'),
      name: 'CodeBricks',
      formats: ['umd'],
      fileName: () => `codebricks.umd.js`,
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
    emptyOutDir: false,
  },
});