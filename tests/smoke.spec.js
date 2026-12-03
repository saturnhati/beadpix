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

test('switches to English and translates dynamic list titles', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('beadpix:lang', 'it'));
  await page.goto('/');

  await expect(page.locator('#btn-save')).toHaveText('Salva');

  await page.locator('[data-lang="en"]').click();

  await expect(page.locator('#btn-save')).toHaveText('Save');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  const title = await page.evaluate(() => {
    const host = document.createElement('div');
    window.BEADPIX.views.renderDesignList(
      host,
      [{ id: 'test', name: 'Test', width: 1, height: 1 }],
      { type: 'design', id: 'test' },
      { onOpen() {}, onDelete() {}, sourceName() { return ''; } }
    );
    return host.querySelector('button').title;
  });

  expect(title).toBe('Delete');

  const fromLabel = await page.evaluate(() =>
    window.BEADPIX.i18n.t('doc.from', { name: 'Heart Demo' })
  );

  expect(fromLabel).toContain('from: Heart Demo');
});
