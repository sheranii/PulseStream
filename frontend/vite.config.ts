import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

const backend = process.env.PULSE_BACKEND || 'http://localhost:8080'
export default defineConfig({
  plugins: [react(), tailwind()],
  server: { proxy: { '/api/': backend, '^/actuator/health$': backend } },
  test: { environment: 'jsdom', maxWorkers: 2, include: ['src/**/*.test.tsx'] },
})
