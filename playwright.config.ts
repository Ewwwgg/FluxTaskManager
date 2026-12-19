import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1440, height: 1000 },
    locale: 'uk-UA',
    timezoneId: 'Europe/Kyiv',
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.FLUX_BROWSER || undefined },
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://127.0.0.1:4173/api/health',
    reuseExistingServer: false,
    env: { FLUX_API_PORT: '0', FLUX_WEB_PORT: '4173' },
  },
})
