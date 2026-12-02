const { test, expect } = require('@playwright/test');

test('boots with the default palette and no page errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');

  await expect(page.locator('#btn-export')).toBeVisible();
  await expect(page.locator('#canvas-empty')).toBeVisible();

  const palette = await page.evaluate(() => window.BEADPIX.DEFAULT_COLORS.length);
  expect(palette).toBeGreaterThan(0);

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('beadpix:v1')));
  expect(Array.isArray(stored.colors)).toBe(true);
  expect(Array.isArray(stored.templates)).toBe(true);
  expect(Array.isArray(stored.designs)).toBe(true);
  expect(errors).toEqual([]);
});
