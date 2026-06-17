import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3034,
    proxy: {
      '/api': { target: 'http://localhost:8034', changeOrigin: true }
    }
  }
})
