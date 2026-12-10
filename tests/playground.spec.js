import { test, expect } from '@playwright/test';

test('workplace case: wrong, hint, complete solution and correct without lesson progress', async ({ page }) => {
  await page.goto('/#/playground');
  const cases = await page.evaluate(async () => (await import('/content/practice/ecommerce-advanced.js')).ecommerceAdvanced);
  expect(cases.length).toBeGreaterThan(0);
  await page.getByRole('button', { name: '職場 SQL 題庫' }).click();
  const practice = page.locator('.pg-question');
  await expect(page.locator('.pg-pickers select')).toHaveCount(1);
  await expect(page.locator('.pg-pickers option')).toHaveCount(cases.length);
  await expect(practice.locator('.ex-title')).toHaveText(cases[0].title);
  await expect(practice.locator('.ex-scenario')).toContainText(cases[0].scenario);
  if (cases[0].deliverable || cases[0].objective) await expect(practice.locator('.pg-brief')).toBeVisible();
  await page.evaluate(() => document.querySelector('.pg-question .CodeMirror').CodeMirror.setValue('SELECT 1 AS incorrect'));
  await practice.getByRole('button', { name: /送出答案/ }).click();
  await expect(practice.locator('.feedback-fail')).toBeVisible();
  await practice.getByRole('button', { name: '提示' }).click();
  await expect(practice.locator('.ex-hints')).not.toBeEmpty();
  await practice.getByRole('button', { name: '看解答' }).click();
  await expect(practice.locator('.ex-solution')).toContainText(cases[0].answer);
  await expect(practice.locator('.ex-solution')).toContainText(cases[0].explanation.slice(0, 8));
  await page.evaluate((sql) => document.querySelector('.pg-question .CodeMirror').CodeMirror.setValue(sql), cases[0].answer);
  await practice.getByRole('button', { name: /送出答案/ }).click();
  await expect(practice.locator('.feedback-ok')).toBeVisible();
  await expect(practice.locator('.badge-ok')).toHaveText('本次 SQL 通過');
  expect(await page.evaluate(() => localStorage.getItem('sqlte.progress.v1'))).toBeNull();
  if (cases.length > 1) {
    await page.getByRole('combobox', { name: '選擇題目' }).selectOption('1');
    await expect(practice.locator('.ex-title')).toHaveText(cases[1].title);
    await page.getByRole('combobox', { name: '選擇題目' }).selectOption('0');
    await expect(practice.locator('.badge')).toHaveText('未作答');
  }
});

test('sandbox mutation survives isolated case and resets', async ({ page }) => {
  await page.goto('/#/playground');
  const sandbox = page.locator('.pg-panel').first();
  await expect(sandbox.locator('.CodeMirror')).toBeVisible();
  await page.evaluate(() => document.querySelector('.pg-panel .CodeMirror').CodeMirror.setValue('CREATE TABLE sandbox_probe (id INTEGER); INSERT INTO sandbox_probe VALUES (42); SELECT * FROM sandbox_probe;'));
  await sandbox.getByRole('button', { name: '執行' }).click();
  await expect(page.locator('.pg-output')).toContainText('42');
  await page.getByRole('button', { name: '職場 SQL 題庫' }).click();
  await page.locator('.pg-question').getByRole('button', { name: '執行' }).click();
  await page.getByRole('button', { name: '自由 SQL 沙盒' }).click();
  await page.evaluate(() => document.querySelector('.pg-panel .CodeMirror').CodeMirror.setValue('SELECT * FROM sandbox_probe'));
  await sandbox.getByRole('button', { name: '執行' }).click();
  await expect(page.locator('.pg-output')).toContainText('42');
  await page.getByRole('button', { name: '重置資料庫' }).click();
  await page.getByRole('button', { name: '還原' }).click();
  await sandbox.getByRole('button', { name: '執行' }).click();
  await expect(page.locator('.pg-output')).toContainText(/no such table|沒有/);
});