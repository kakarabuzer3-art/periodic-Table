import { defineConfig, devices } from '@playwright/test'

/**
 * Real-browser tests at five widths. Chromium comes from Playwright's own download by default.
 * Where that download is not possible, point at an existing Chromium: PW_CHROMIUM_PATH=/path/to/chrome
 */
const executablePath = process.env.PW_CHROMIUM_PATH

const desktop = devices['Desktop Chrome']
const phone = devices['Pixel 7']

export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/.results',
  fullyParallel: true,
  workers: 3,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    launchOptions: executablePath ? { executablePath, args: ['--no-sandbox', '--disable-gpu'] } : {},
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    // Never reuse a server: a stale build would silently be tested instead of the current code.
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    { name: 'w320', use: { ...phone, viewport: { width: 320, height: 640 } } },
    { name: 'w390', use: { ...phone, viewport: { width: 390, height: 844 } } },
    { name: 'w768', use: { ...desktop, viewport: { width: 768, height: 1024 } } },
    { name: 'w1024', use: { ...desktop, viewport: { width: 1024, height: 768 } } },
    { name: 'w1440', use: { ...desktop, viewport: { width: 1440, height: 900 } } },
  ],
})
