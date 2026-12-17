import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Send API calls to the Express server so there are no CORS problems
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
