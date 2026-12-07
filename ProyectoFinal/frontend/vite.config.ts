import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    // El proxy mantiene la cookie de sesión en el mismo origen.
    proxy: {
      '/api': process.env['API_PROXY'] ?? 'http://localhost:4000',
    },
  },
});
