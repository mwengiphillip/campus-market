import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()], // <-- tailwindcss() was missing before
  server: {
    port: 5173,
    proxy: {
      // Forwards /api/* to the Express backend (which runs on port 3000),
      // so the frontend can call relative paths like "/api/auth/login".
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
