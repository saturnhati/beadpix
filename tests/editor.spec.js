const { test, expect } = require('@playwright/test');

async function newDesign(page, name) {
  await page.locator('#btn-new').click();
  await page.locator('#new-name').fill(name);
  await page.locator('#new-w').fill('5');
  await page.locator('#new-h').fill('5');
  await page.locator('#new-ok').click();
  await expect(page.locator('#canvas')).toBeVisible();
}

async function savedGrid(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('beadpix:v1')).designs[0].grid);
}

test('draws, saves, undoes and redoes a bead', async ({ page }) => {
  await page.goto('/');
  await newDesign(page, 'editor-test');

  const box = await page.locator('#canvas').boundingBox();
  expect(box).toBeTruthy();
  const cell = box.width / 5;
  await page.mouse.click(box.x + cell * 0.5, box.y + cell * 0.5);

  await page.locator('#btn-save').click();
  expect((await savedGrid(page))[0]).toBeTruthy();

  await page.locator('#tools button[title="Annulla"]').click();
  await page.locator('#btn-save').click();
  expect((await savedGrid(page))[0]).toBeNull();

  await page.locator('#tools button[title="Ripeti"]').click();
  await page.locator('#btn-save').click();
  expect((await savedGrid(page))[0]).toBeTruthy();
});

test('undoes and redoes a flood fill', async ({ page }) => {
  await page.goto('/');
  await newDesign(page, 'fill-test');

  await page.locator('#tools button[title="Riempi"]').click();
  const box = await page.locator('#canvas').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.locator('#btn-save').click();
  expect((await savedGrid(page)).every(Boolean)).toBe(true);

  await page.locator('#tools button[title="Annulla"]').click();
  await page.locator('#btn-save').click();
  expect((await savedGrid(page)).every((cell) => cell === null)).toBe(true);

  await page.locator('#tools button[title="Ripeti"]').click();
  await page.locator('#btn-save').click();
  expect((await savedGrid(page)).every(Boolean)).toBe(true);
});

test('undoes and redoes clearing the grid', async ({ page }) => {
  await page.goto('/');
  await newDesign(page, 'clear-test');

  const box = await page.locator('#canvas').boundingBox();
  const cell = box.width / 5;
  await page.mouse.click(box.x + cell * 0.5, box.y + cell * 0.5);
  await page.locator('#btn-save').click();
  expect((await savedGrid(page))[0]).toBeTruthy();

  await page.locator('#tools button[title="Svuota tutto"]').click();
  await page.locator('#confirm-ok').click();
  await page.locator('#btn-save').click();
  expect((await savedGrid(page)).every((cell) => cell === null)).toBe(true);

  await page.locator('#tools button[title="Annulla"]').click();
  await page.locator('#btn-save').click();
  expect((await savedGrid(page))[0]).toBeTruthy();

  await page.locator('#tools button[title="Ripeti"]').click();
  await page.locator('#btn-save').click();
  expect((await savedGrid(page)).every((cell) => cell === null)).toBe(true);
});

test('creates a design from a template', async ({ page }) => {
  await page.goto('/');

  await page.locator('#btn-new-template').click();
  await page.locator('#tpl-name').fill('Template test');
  await page.locator('#tpl-w').fill('3');
  await page.locator('#tpl-h').fill('3');
  await page.locator('#tpl-ok').click();

  await expect(page.locator('#template-list .nm', { hasText: 'Template test' })).toHaveCount(1);

  await page.locator('#template-list .item button[title="Nuovo design da questo"]').click();
  await page.locator('#prompt-input').fill('From template');
  await page.locator('#prompt-ok').click();

  await expect(page.locator('#design-list .nm', { hasText: 'From template' })).toHaveCount(1);

  const design = await page.evaluate(() => JSON.parse(localStorage.getItem('beadpix:v1')).designs[0]);
  expect(design.name).toBe('From template');
  expect(design.sourceTemplateId).toBeTruthy();
});
