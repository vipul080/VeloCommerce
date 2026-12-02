import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// In development, requests to /api are proxied to the Spring Boot backend,
// so the browser never makes a cross-origin call.
// Set VITE_PROXY_TARGET in frontend/.env.local to point at another backend,
// e.g. VITE_PROXY_TARGET=https://velocommerce.onrender.com
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_PROXY_TARGET || 'http://localhost:8081'

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': { target, changeOrigin: true, secure: true },
      },
    },
  }
})
