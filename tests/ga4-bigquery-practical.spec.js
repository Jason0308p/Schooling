import { test, expect } from '@playwright/test';

const BASE = '/#/learn/ga4-bigquery-practical/';

test('GA4 BigQuery 實作：任務、SQL 資源、錯答與答對，不冒稱站內執行', async ({ page }) => {
  const errors = [];
  const sqlRequests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (/sql-wasm/.test(r.url())) sqlRequests.push(r.url()); });
  await page.goto(`${BASE}gbqp-u01-l01`);
  await expect(page.locator('h1').first()).toContainText('先定義報表粒度');
  await expect(page.getByText('先操作：寫契約與稽核 SQL')).toBeVisible();
  const setup = page.getByRole('link', { name: 'fixture GoogleSQL' });
  await expect(setup).toBeVisible();
  const url = await setup.getAttribute('href');
  const file = await page.request.get(new URL(url, page.url()).toString());
  expect(file.ok()).toBe(true);
  expect(await file.text()).toContain('CREATE TEMP TABLE fixture_events');
  const wrong = page.locator('.exercise').first();
  await wrong.locator('.mcq-option').first().click();
  await expect(wrong.locator('.mcq-feedback')).toBeVisible();
  await page.goto(`${BASE}gbqp-u01-l02`);
  await expect(page.getByText('反例：先跑錯的，再修')).toBeVisible();
  const right = page.locator('.exercise').first();
  await right.locator('.mcq-option').nth(2).click();
  await expect(right.locator('.mcq-feedback')).toBeVisible();
  expect(sqlRequests).toEqual([]);
  expect(errors).toEqual([]);
});

test('GA4 BigQuery 實作：手機課文不水平溢出', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of ['gbqp-u01-l01', 'gbqp-u01-l02', 'gbqp-u02-l01', 'gbqp-u02-l02', 'gbqp-u03-l01', 'gbqp-u03-l02', 'gbqp-u04-l01', 'gbqp-u04-l02', 'gbqp-u05-l01', 'gbqp-u05-l02', 'gbqp-u06-l01', 'gbqp-u06-l02']) {
    await page.goto(`${BASE}${id}`);
    await expect(page.locator('h1').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

test('GA4 BigQuery 第二單元：staging/session SQL 可讀，方法題答錯與答對', async ({ page }) => {
  await page.goto(`${BASE}gbqp-u02-l01`);
  const stagingLink = page.getByRole('link', { name: 'staging-event.sql' }).first();
  const staging = await page.request.get(new URL(await stagingLink.getAttribute('href'), page.url()).toString());
  expect(staging.ok()).toBe(true);
  expect(await staging.text()).toContain('CREATE TEMP TABLE staging_event');
  const wrong = page.locator('.exercise').first();
  await wrong.locator('.mcq-option').first().click();
  await expect(wrong.locator('.mcq-feedback')).toBeVisible();
  await page.goto(`${BASE}gbqp-u02-l02`);
  const sessionLink = page.getByRole('link', { name: 'session-fact.sql' }).first();
  const session = await page.request.get(new URL(await sessionLink.getAttribute('href'), page.url()).toString());
  expect(session.ok()).toBe(true);
  expect(await session.text()).toContain('CREATE TEMP TABLE session_fact');
  const right = page.locator('.exercise').first();
  await right.locator('.mcq-option').nth(1).click();
  await expect(right.locator('.mcq-feedback')).toBeVisible();
});

test('GA4 BigQuery 第四單元：30 天 mart 與 QA 腳本可讀、方法題互動', async ({ page }) => {
  for (const [lessonId, filename] of [
    ['gbqp-u04-l01', 'mart-fact.sql'],
    ['gbqp-u04-l02', 'mart-qa.sql'],
  ]) {
    await page.goto(`${BASE}${lessonId}`);
    const link = page.locator(`a[href*="${filename}"]`).first();
    const href = await link.getAttribute('href');
    const response = await page.request.get(new URL(href, page.url()).toString());
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain('CREATE TEMP TABLE mart_raw_events');
    const card = page.locator('.exercise').first();
    await card.locator('.mcq-option').nth(1).click();
    await expect(card.locator('.mcq-feedback')).toBeVisible();
  }
});

test('GA4 BigQuery 第五單元：重播與 QA 資源可讀，錯答／答對', async ({ page }) => {
  for (const [lessonId, filename, choice] of [
    ['gbqp-u05-l01', 'delivery-rebuild.sql', 0],
    ['gbqp-u05-l02', 'delivery-qa.sql', 1],
  ]) {
    await page.goto(`${BASE}${lessonId}`);
    const href = await page.locator(`a[href*="${filename}"]`).first().getAttribute('href');
    const response = await page.request.get(new URL(href, page.url()).toString());
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain(filename === 'delivery-rebuild.sql' ? 'CREATE TEMP TABLE raw_events' : 'FULL OUTER JOIN rebuilt');
    const card = page.locator('.exercise').first();
    await card.locator('.mcq-option').nth(choice).click();
    await expect(card.locator('.mcq-feedback')).toBeVisible();
  }
});

test('GA4 BigQuery 全部十二課引用的練習資源可讀', async ({ page }) => {
  for (const unit of ['u01', 'u02', 'u03', 'u04', 'u05', 'u06']) {
    for (const lesson of ['l01', 'l02']) {
      await page.goto(`${BASE}gbqp-${unit}-${lesson}`);
      const assets = page.locator('a[href*="content/resources/ga4-bigquery-practical/"]');
      await expect(assets.first()).toBeVisible();
      const links = await assets.evaluateAll(nodes => nodes.map(node => node.href));
      expect(links.length).toBeGreaterThan(0);
      for (const href of links) {
        const response = await page.request.get(href);
        expect(response.ok(), href).toBe(true);
      }
    }
  }
});

test('GA4 BigQuery 獨立挑戰：先做 starter，解答只在下一課', async ({ page }) => {
  await page.goto(`${BASE}gbqp-u06-l01`);
  await expect(page.locator('.lesson-article')).toContainText('先完成 SQL');
  await expect(page.locator('a[href*="challenge-solution.sql"]')).toHaveCount(0);
  for (const filename of ['challenge-setup.sql', 'challenge-starter.sql', 'challenge-fixture.json']) {
    const href = await page.locator(`a[href*="${filename}"]`).first().getAttribute('href');
    expect((await page.request.get(new URL(href, page.url()).toString())).ok()).toBe(true);
  }
  const wrong = page.locator('.exercise').first();
  await wrong.locator('.mcq-option').first().click();
  await expect(wrong.locator('.mcq-feedback')).toBeVisible();
  await page.goto(`${BASE}gbqp-u06-l02`);
  await expect(page.locator('a[href*="challenge-solution.sql"]').first()).toBeVisible();
  await expect(page.locator('a[href*="challenge-expected.json"]').first()).toBeVisible();
  const right = page.locator('.exercise').first();
  await right.locator('.mcq-option').nth(2).click();
  await expect(right.locator('.mcq-feedback')).toBeVisible();
});

test('GA4 BigQuery 第三單元：交易與退款 SQL 可下載，錯答與答對', async ({ page }) => {
  for (const [lessonId, filename, choice] of [
    ['gbqp-u03-l01', 'transaction-fact.sql', 0],
    ['gbqp-u03-l02', 'item-refund.sql', 2],
  ]) {
    await page.goto(`${BASE}${lessonId}`);
    const link = page.getByRole('link', { name: filename }).first();
    const href = await link.getAttribute('href');
    const response = await page.request.get(new URL(href, page.url()).toString());
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain('CREATE TEMP TABLE transaction_events');
    const card = page.locator('.exercise').first();
    await card.locator('.mcq-option').nth(choice).click();
    await expect(card.locator('.mcq-feedback')).toBeVisible();
  }
});
