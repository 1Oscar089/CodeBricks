import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'CodeBricks',             // ← global en UMD
      formats: ['es', 'cjs', 'umd'],  // ← UMD añadido
      fileName: (format) => {
        if (format === 'es') return 'codebricks.js';
        if (format === 'cjs') return 'codebricks.cjs';
        if (format === 'umd') return 'codebricks.umd.js';
        if (format === 'iife') return 'codebricks.iife.js';
        return `codebricks.${format}.js`;
      },
    },
    rollupOptions: {
      external: [],
      // ⚠️ Si añades peer deps (ej. react) más adelante, descomenta:
      // output: {
      //   globals: {
      //     react: 'React',
      //     'react-dom': 'ReactDOM',
      //   },
      // },
      output: {
        exports: 'named',
      },
    },
    sourcemap: true,
    minify: 'esbuild',
    target: 'es2020',
    emptyOutDir: true,
  },

  server: {
    port: 5173,
    open: '/demo/index.html',
  },
});