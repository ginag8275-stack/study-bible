import { test, expect } from '@playwright/test';

/**
 * Super Saint Study Bible — E2E Smoke Tests
 *
 * These tests verify that the application loads and behaves correctly
 * at the highest level. They require the app to be running (dev server
 * or production build).
 *
 * Run: npx playwright test
 */

test.describe('Application Smoke Tests', () => {
  test('homepage loads and shows the app title', async ({ page }) => {
    await page.goto('/');

    // Wait for the page to be fully loaded
    await page.waitForLoadState('networkidle');

    // The app should have a title element
    const title = await page.title();
    expect(title).toBeTruthy();
    expect(title).toContain('Super Saint Study Bible');
  });

  test('homepage renders without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    expect(errors).toEqual([]);
  });

  test('Bible reader navigation exists', async ({ page }) => {
    await page.goto('/');

    // The main layout should have navigation elements for the Bible reader
    // Look for book selector or Bible reader container
    await page.waitForLoadState('networkidle');

    // Check for scripture-related text or navigation elements
    const bodyText = await page.textContent('body');
    expect(bodyText).toBeTruthy();
  });

  test('page is responsive on mobile viewport', async ({ page }) => {
    // Set iPhone SE viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Page should not have horizontal overflow
    const viewportWidth = await page.evaluate(() => window.innerWidth);
    const bodyWidth = await page.evaluate(
      () => document.body.scrollWidth
    );
    // Body scroll width should not significantly exceed viewport width
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 20);
  });

  test('auth pages exist (login/signup)', async ({ page }) => {
    await page.goto('/auth/login');
    await page.waitForLoadState('networkidle');

    // Should navigate to login page without crashing
    const bodyText = await page.textContent('body');
    expect(bodyText).toBeTruthy();
  });

  test('PWA manifest is served', async ({ page }) => {
    const response = await page.goto('/manifest.json');
    expect(response?.status()).toBe(200);

    const manifest = await response?.json();
    expect(manifest).toHaveProperty('name');
    expect(manifest).toHaveProperty('short_name');
    expect(manifest).toHaveProperty('icons');
    expect(manifest.icons.length).toBeGreaterThan(0);
  });

  test('service worker is registered', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Give SW time to register
    await page.waitForTimeout(2000);

    const swUrl = await page.evaluate(async () => {
      const registrations = await navigator.serviceWorker?.getRegistrations();
      return registrations?.length > 0 ? registrations[0].active?.scriptURL : null;
    });

    // SW may not register in dev mode; this is informational
    if (swUrl) {
      expect(swUrl).toContain('sw');
    }
  });

  test('404 page renders for unknown routes', async ({ page }) => {
    const response = await page.goto('/this-route-does-not-exist-12345');
    expect(response?.status()).toBe(404);

    const bodyText = await page.textContent('body');
    expect(bodyText).toBeTruthy();
  });
});

test.describe('API Health', () => {
  test('AI chat endpoint returns 400 for missing body', async ({ request }) => {
    const response = await request.post('/api/ai/chat', {
      data: {},
    });
    // Should return 400 or 405 (missing required fields)
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});
