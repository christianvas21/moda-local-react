import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Configuración de Vite (desarrollo y construcción) y de Vitest (pruebas unitarias de src/utils/).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
    passWithNoTests: true,
  },
})
