import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// GitHub Pages serves a project site from /<repository>/. The deploy workflow sets VITE_BASE from
// actions/configure-pages; local development, tests and previews keep the root path.
const base = process.env.VITE_BASE ? process.env.VITE_BASE.replace(/\/?$/, '/') : '/'

export default defineConfig({
  base,
  plugins: [react()],
  test: { include: ['src/**/*.test.ts'] },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/[\\/]node_modules[\\/]three[\\/]/.test(id)) return 'three'
        },
      },
    },
  },
})
