import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';

test('DS capstone exposes three real executable packages', async ({ request }) => {
  for (const mode of ['worked', 'guided', 'challenge']) {
    expect(existsSync(`content/resources/ds-capstone/${mode}.zip`)).toBe(true);
    const response = await request.get(`/content/resources/ds-capstone/${mode}.zip`);
    expect(response.ok()).toBe(true);
    expect((await response.body()).subarray(0, 2).toString()).toBe('PK');
  }
});

for (const width of [1440, 390]) test(`DS path downloads and wrong/right checkpoints ${width}px`, async ({ page }) => {
  const errors = [], sql = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (/sql-wasm/.test(r.url())) sql.push(r.url()); });
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/');
  await expect(page.getByText('DS 模型交付路徑', { exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'DS 專案', exact: true }).click();
  await expect(page.locator('.catalog-card')).toHaveCount(1);
  await expect(page.locator('.catalog-card')).toContainText('DS 工作實戰');
  await page.getByRole('tab', { name: 'DA 專案', exact: true }).click();
  await expect(page.locator('.catalog-card')).toHaveCount(1);
  await page.getByRole('tab', { name: 'SQL 分析', exact: true }).click();
  await expect(page.locator('.catalog-card')).toHaveCount(5);
  await page.goto('/#/course/ds-capstone');
  await expect(page.locator('h1')).toContainText('DS 工作實戰');
  const { unit } = await import('../content/courses/ds-capstone/units/u01/unit.js');
  for (let i = 0; i < 3; i++) {
    const mode = ['worked', 'guided', 'challenge'][i];
    await page.goto(`/#/learn/ds-capstone/dsc-u01-l0${i + 1}`);
    await page.waitForLoadState('networkidle');
    const article = page.locator('.lesson-article');
    await expect(article).toContainText(i === 2 ? '獨立挑戰' : 'validation');
    await expect(page.locator('.completion')).toContainText('專案交付仍需人工');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const href of await article.locator('a').evaluateAll(as => as.map(a => a.getAttribute('href')).filter(x => x?.startsWith('content/')))) {
      expect((await page.request.get('/' + href)).ok(), href).toBe(true);
    }
    const downloadWait = page.waitForEvent('download');
    await article.locator(`a[href="content/resources/ds-capstone/${mode}.zip"]`).click();
    const download = await downloadWait;
    expect(download.suggestedFilename()).toBe(`${mode}.zip`);
    expect(await download.failure()).toBe(null);
    const ex = page.locator('.exercise');
    await ex.nth(0).locator('.mcq-option').nth((unit.lessons[i].exercises[0].answer + 1) % 4).click();
    await expect(ex.nth(0).locator('.feedback-fail')).toBeVisible();
    await ex.nth(1).locator('.mcq-option').nth(unit.lessons[i].exercises[1].answer).click();
    await expect(ex.nth(1)).toHaveClass(/is-solved/);
  }
  expect(errors).toEqual([]); expect(sql).toEqual([]);
});

test('DS additions preserve SQL non-SQL statistics and DA routes', async ({ page }) => {
  for (const route of ['#/learn/sql-foundations/u00-l01', '#/learn/data-structures/ds-u01-l01',
    '#/learn/statistics-foundations/stf-u01-l01', '#/statistics-lab', '#/learn/da-capstone/dac-u01-l01']) {
    await page.goto('/' + route); await expect(page.locator('h1').first()).toBeVisible();
  }
});
