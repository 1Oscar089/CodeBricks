import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.js'),
      name: 'CodeBricks',
      formats: ['umd'],
      fileName: () => 'codebricks.umd.js',
    },
    rollupOptions: {
      external: [/^firebase(\/.*)?$/],
      output: {
        globals: {
          'firebase/app': 'firebaseApp',
          'firebase/auth': 'firebaseAuth',
          'firebase/firestore': 'firebaseFirestore',
          'firebase/storage': 'firebaseStorage',
          'firebase/analytics': 'firebaseAnalytics',
        },
      },
    },
    cssCodeSplit: false,
    emptyOutDir: false,
  },
});