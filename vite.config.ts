import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Same-origin /api in dev, like the Vercel rewrite in production, so the session cookie needs no CORS.
  server: { proxy: { '/api': 'http://localhost:3001' } },
})
