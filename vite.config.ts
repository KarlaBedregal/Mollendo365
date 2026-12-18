import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Rutas relativas: permite publicar en GitHub Pages u otro hosting estático.
  base: './',
  plugins: [react(), tailwindcss()],
})
