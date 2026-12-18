import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Local dev: /api → :3001. Production uses VITE_API_URL on Render (see .env.example).
  server: { proxy: { '/api': 'http://localhost:3001' } },
})
