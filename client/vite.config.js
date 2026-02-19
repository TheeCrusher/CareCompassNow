import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The proxy setting is the key to making dev mode work without CORS errors.
// When your React app makes a request to /api/anything, Vite intercepts it
// and forwards it to your Express server on port 3001 — as if they were
// the same server. This matches how production would work.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
