import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for Super Saint Study Bible.
 *
 * Prerequisites:
 * - Install: npm install -D @playwright/test
 * - Install browsers: npx playwright install
 * - Start dev server: npm run dev  (or a production build: npm run build && npm start)
 *
 * Run tests:
 *   npx playwright test
 *   npx playwright test --ui     # interactive mode
 *   npx playwright test --debug  # step-through debugging
 */

// Read base URL from environment or use default
const PORT = process.env.PORT || '3000';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'],
  ],

  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Mobile-first: also test as iPhone SE viewport
      },
    },
    {
      name: 'mobile',
      use: {
        ...devices['iPhone SE'],
      },
    },
    {
      name: 'tablet',
      use: {
        ...devices['iPad Mini'],
      },
    },
  ],

  webServer: process.env.CI
    ? {
        command: 'npm run build && npm start',
        port: Number(PORT),
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      }
    : undefined,
});
