import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Alamat backend Laravel saat development, bisa diganti lewat VITE_BACKEND_URL di .env
const DEFAULT_BACKEND_URL = 'http://127.0.0.1:8000'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const backendUrl = env.VITE_BACKEND_URL || DEFAULT_BACKEND_URL

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // Teruskan /api ke Laravel supaya tidak kena masalah CORS
      proxy: {
        '/api': { target: backendUrl, changeOrigin: true },
      },
    },
  }
})
