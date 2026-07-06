// vite.config.js
// Vite build tool configuration for the DevTrackr frontend

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API requests to the backend so we avoid CORS issues in development
    // Any request to /api/* will be forwarded to http://localhost:5000
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
