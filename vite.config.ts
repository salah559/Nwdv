import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  build: {
    outDir: 'assets/vendor',
    emptyOutDir: false,
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        'pricing-engine': path.resolve(__dirname, 'src/pricing/main.tsx'),
        'admin': path.resolve(__dirname, 'src/admin/main.tsx')
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]'
      }
    }
  }
});
