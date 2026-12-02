const { test, expect } = require('@playwright/test');

const COLOR = { code: 'A1', name: 'Alpha', hex: '#112233' };

async function readStore(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('beadpix:v1')));
}

test('copies the legacy hama-editor store into beadpix:v1', async ({ page }) => {
  const legacy = {
    colors: [COLOR],
    templates: [],
    designs: [],
    sourceMigrated: true,
    colorsMigrated3: true
  };

  await page.addInitScript((value) => {
    localStorage.clear();
    localStorage.setItem('hama-editor:v1', JSON.stringify(value));
  }, legacy);

  await page.goto('/');

  const stored = await readStore(page);
  expect(stored.colors).toEqual([COLOR]);
  expect(await page.evaluate(() => localStorage.getItem('hama-editor:v1'))).toBeTruthy();
});

test('links designs to the single legacy template', async ({ page }) => {
  const stored = {
    colors: [COLOR],
    templates: [{ id: 't1', name: 'Template', width: 2, height: 2, grid: [null, null, null, null] }],
    designs: [{ id: 'd1', name: 'Design', width: 2, height: 2, grid: [null, null, null, null] }],
    sourceMigrated: false,
    colorsMigrated3: true
  };

  await page.addInitScript((value) => {
    localStorage.clear();
    localStorage.setItem('beadpix:v1', JSON.stringify(value));
  }, stored);

  await page.goto('/');

  const result = await readStore(page);
  expect(result.sourceMigrated).toBe(true);
  expect(result.designs[0].sourceTemplateId).toBe('t1');
});

test('resets colors to the current default palette', async ({ page }) => {
  const stored = {
    colors: [{ code: 'OLD', name: 'Old', hex: '#000000' }],
    templates: [],
    designs: [],
    sourceMigrated: true,
    colorsMigrated3: false
  };

  await page.addInitScript((value) => {
    localStorage.clear();
    localStorage.setItem('beadpix:v1', JSON.stringify(value));
  }, stored);

  await page.goto('/');

  const result = await readStore(page);
  const defaults = await page.evaluate(() => window.BEADPIX.DEFAULT_COLORS.map((color) => color.code));
  expect(result.colors.map((color) => color.code)).toEqual(defaults);
  expect(result.colorsMigrated3).toBe(true);
});
