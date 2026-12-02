const { test, expect } = require('@playwright/test');

test.describe('English browser', () => {
  test.use({ locale: 'en-US' });

  test('starts in English and switches to Italian', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#btn-new')).toHaveText('New');
    await expect(page.locator('#btn-count')).toHaveText('Count');
    await expect(page.locator('#tools button[title="Pencil"]')).toHaveCount(1);
    await expect(page.locator('#brand-filter option').first()).toHaveText('All');
    await expect(page.locator('#trace-info')).toHaveText('scale: n/a');
    await expect(page.locator('.hint').first()).toContainText('Click a template');
    await expect(page.locator('[data-lang="en"]')).toHaveAttribute('aria-pressed', 'true');

    await page.locator('[data-lang="it"]').click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await expect(page.locator('#btn-new')).toHaveText('Nuovo');
    await expect(page.locator('#tools button[title="Penna"]')).toHaveCount(1);
    await expect(page.locator('#brand-filter option').first()).toHaveText('Tutte');
    await expect(page.locator('#trace-info')).toHaveText('scala: n/d');
    await expect(page.locator('.hint').first()).toContainText('Clicca un template');
    await expect(page.locator('[data-lang="it"]')).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('Italian browser', () => {
  test.use({ locale: 'it-IT' });

  test('remembers English after a reload', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await expect(page.locator('#btn-new')).toHaveText('Nuovo');

    await page.locator('[data-lang="en"]').click();
    await expect(page.locator('#btn-new')).toHaveText('New');

    await page.reload();

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#btn-new')).toHaveText('New');
    await expect(page.locator('[data-lang="en"]')).toHaveAttribute('aria-pressed', 'true');
  });
});
