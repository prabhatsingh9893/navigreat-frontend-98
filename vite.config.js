import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vitejs.dev/config/
export default defineConfig(() => ({
  // ✅ FIX: Absolute path for Vercel stability (Avoids header/MIME errors)
  base: '/',

  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'campus-3d';
          if (id.includes('/node_modules/react-dom/') || id.includes('/node_modules/react/') ||
              id.includes('/node_modules/scheduler/')) return 'react-runtime';
          if (id.includes('node_modules')) {
            if (id.includes('framer-motion')) {
              return 'vendor-framer-motion';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-lucide-react';
            }
            // Let Rollup keep route-specific dependencies out of the entry bundle.
            return undefined;
          }
        }
      }
    }
  },
  server: {
    proxy: {
      '/api/navimatch': 'http://127.0.0.1:5088',
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
      '/socket.io': {
        target: 'http://localhost:5000', // Forward socket connections to backend
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    },
    headers: {
      // ⚠️ Commented out to prevent "Blocked by Response" error for Zoom assets
      // "Cross-Origin-Embedder-Policy": "require-corp",
      "Cross-Origin-Opener-Policy": "unsafe-none",
    },
  },
}));// forced restart timestamp: 123456
