import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  retries: 0,
  use: {
    baseURL: process.env.PULSE_URL || 'http://127.0.0.1:8081',
    viewport: { width: 1360, height: 900 },
    colorScheme: 'light',
    trace: 'off',
  },
})
