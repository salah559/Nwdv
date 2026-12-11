import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  publicDir: false,
  define: {
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  build: {
    outDir: 'assets/vendor',
    emptyOutDir: false,
    cssCodeSplit: false,
    lib: {
      entry: path.resolve(__dirname, 'src/pricing/main.tsx'),
      name: 'NovaWebPricingEngine',
      formats: ['iife'],
      fileName: () => 'pricing-engine.js',
      cssFileName: 'pricing-engine'
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'pricing-engine.css';
          }
          return '[name][extname]';
        }
      }
    }
  }
});
