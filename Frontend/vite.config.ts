import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Port backend Laravel saat development
const BACKEND_URL = 'http://localhost:8000'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Teruskan /api ke Laravel supaya tidak kena masalah CORS
    proxy: {
      '/api': { target: BACKEND_URL, changeOrigin: true },
    },
  },
})
