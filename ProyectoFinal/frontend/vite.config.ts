import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    // El proxy mantiene las peticiones y la cookie de sesión en el mismo origen durante el desarrollo.
    proxy: {
      '/api': process.env['API_PROXY'] ?? 'http://localhost:4000',
    },
  },
});
