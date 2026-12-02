const fs = require('fs');
const { test, expect } = require('@playwright/test');

test('exports the JSON backup', async ({ page }) => {
  await page.goto('/');

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#btn-export').click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('beadpix-backup.json');
  const backupPath = await download.path();
  expect(backupPath).toBeTruthy();

  const data = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('beadpix:v1')));

  expect(Array.isArray(data.colors)).toBe(true);
  expect(Array.isArray(data.templates)).toBe(true);
  expect(Array.isArray(data.designs)).toBe(true);
  expect(data.colors.length).toBe(stored.colors.length);
});

test('exports the open design as PNG', async ({ page }) => {
  await page.goto('/');

  await page.locator('#btn-new').click();
  await page.locator('#new-name').fill('png-test');
  await page.locator('#new-w').fill('5');
  await page.locator('#new-h').fill('5');
  await page.locator('#new-ok').click();
  await expect(page.locator('#canvas')).toBeVisible();

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#btn-png').click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('png-test.png');
  const pngPath = await download.path();
  const signature = fs.readFileSync(pngPath).subarray(0, 8);
  expect([...signature]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
});

test('imports a JSON backup', async ({ page }) => {
  await page.goto('/');

  const backup = {
    colors: [{ code: 'A1', name: 'Alpha', hex: '#112233' }],
    templates: [],
    designs: [{ id: 'd-import', name: 'Imported design', width: 1, height: 1, grid: [null] }],
    sourceMigrated: true,
    colorsMigrated3: true
  };

  const chooserPromise = page.waitForEvent('filechooser');
  await page.locator('#btn-import').click();
  const chooser = await chooserPromise;
  await chooser.setFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup))
  });

  await expect(page.locator('#design-list .nm', { hasText: 'Imported design' })).toHaveCount(1);

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('beadpix:v1')));
  expect(stored.designs[0].name).toBe('Imported design');
  expect(stored.colors[0].code).toBe('A1');
});

test('reports an invalid import', async ({ page }) => {
  await page.goto('/');

  const chooserPromise = page.waitForEvent('filechooser');
  await page.locator('#btn-import').click();
  const chooser = await chooserPromise;
  await chooser.setFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}')
  });

  await expect(page.locator('#confirm-modal')).not.toHaveClass(/hidden/);
  await expect(page.locator('#confirm-message')).toHaveText('File non valido.');

  await page.locator('#confirm-ok').click();
  await expect(page.locator('#confirm-modal')).toHaveClass(/hidden/);
});
