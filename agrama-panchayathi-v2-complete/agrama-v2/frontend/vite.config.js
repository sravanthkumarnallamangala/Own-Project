import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
css: {
    postcss: './postcss.config.js',
  },

  server: { 
    proxy: { 
      '/api': 'http://localhost:5000' 
    },
    hmr: {
      overlay: false
    }
  }
})
