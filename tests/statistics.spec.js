import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
const fixtures = JSON.parse(readFileSync(new URL('../content/resources/statistics/verified-results.json', import.meta.url), 'utf8'));
const caseFixtures = JSON.parse(readFileSync(new URL('../content/resources/statistics/case-results.json', import.meta.url), 'utf8'));
const statisticsCourses = [['statistics-foundations', 'stf'], ['statistics-methods', 'stm'], ['statistics-practice', 'stp']];

test('案例教材契約：雙讀法、數值作業、MAIN語意與所有內部連結', async () => {
  const routes = new Set();
  for (const [course, prefix] of statisticsCourses) {
    routes.add(`#/course/${course}`);
    for (let n=1;n<=4;n++) routes.add(`#/learn/${course}/${prefix}-u01-l0${n}`);
  }
  routes.add('#/statistics-lab');
  let totalSnippets = 0;
  for (const [course] of statisticsCourses) {
    const { unit } = await import(`../content/courses/${course}/units/u01/unit.js`);
    for (const lesson of unit.lessons) {
      const text = readFileSync(new URL(lesson.body), 'utf8');
      for (const expected of ['觀念查閱／複習','案例完整推導','基本概念與符號','MAIN','模擬教學資料','案例改條件任務','解答','評分規準']) expect(text, lesson.id).toContain(expected);
      expect(text, lesson.id).toMatch(/^## 基本概念與符號\s*$/m);
      const snippets = [...text.matchAll(/^```python\s*$/gm)];
      expect(snippets.length).toBe(2); totalSnippets += snippets.length;
      expect(text).not.toContain('官方方法參考');
      for (const [, target] of text.matchAll(/\]\(([^)]+)\)/g)) {
        if (target.startsWith('#/')) expect(routes.has(target), `${lesson.id}: ${target}`).toBe(true);
        else if (target.startsWith('content/')) expect(existsSync(new URL(`../${target}`, import.meta.url)), target).toBe(true);
      }
      for (const exercise of lesson.exercises) {
        expect(exercise.options).toHaveLength(4);
        expect(exercise.question).toMatch(/CTA|MAIN|RUN-IN|SPARSE|THREE|FUNNEL|SEGMENT|VALUE|SRM-FAIL/);
      }
    }
  }
  expect(totalSnippets).toBe(24);
  expect(caseFixtures.main_counts).toEqual({ A: { qualified:100,n:1000,clicked:300,error:20 }, B: { qualified:150,n:1000,clicked:450,error:40 } });
  expect(caseFixtures.guardrail_ci[0]).toBeLessThan(.01);
  expect(caseFixtures.guardrail_ci[1]).toBeGreaterThan(.01);
});

for (const width of [1440,390]) {
  test(`完整案例12課雙層標題與公式表格無溢出 ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height:900 });
    for (const [course,prefix] of statisticsCourses) {
      for (let n=1;n<=4;n++) {
        await page.goto(`/#/learn/${course}/${prefix}-u01-l0${n}`);
        await page.waitForLoadState('networkidle');
        await expect(page.locator('.lesson-article')).toContainText('基本概念與符號');
        await expect(page.locator('.lesson-article')).toContainText('案例完整推導');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      }
    }
    await expect(page.locator('.lesson-article')).toContainText('決策備忘錄');
    await page.locator('.lesson-article a[href="#/learn/statistics-foundations/stf-u01-l01"]').click();
    await expect(page.locator('.lesson-article')).toContainText('全程地圖');
  });
}


for (const [courseId, prefix] of [['statistics-foundations', 'stf'], ['statistics-methods', 'stm'], ['statistics-practice', 'stp']]) {
  for (let number = 1; number <= 4; number++) {
    const lessonId = `${prefix}-u01-l${String(number).padStart(2, '0')}`;
    test(`${lessonId}：課文數值、lab連結、新題答錯及答對`, async ({ page }) => {
      const errors = []; const sqlRequests = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('request', r => { if (/sql-wasm/.test(r.url())) sqlRequests.push(r.url()); });
      await page.goto(`/#/learn/${courseId}/${lessonId}`);
      await page.waitForLoadState('networkidle');
      const answers = await page.evaluate(async ({ courseId, lessonId }) => {
        const { loadCourse } = await import('/src/core/courseRegistry.js');
        const c = await loadCourse(courseId);
        return c.flat.find(x => x.lesson.id === lessonId).lesson.exercises.map(e => e.answer);
      }, { courseId, lessonId });
      const exercises = page.locator('.exercise');
      await expect(exercises).toHaveCount(2);
      await expect(page.locator('.lesson-article')).toContainText('改條件任務');
      await expect(page.locator('.lesson-article')).toContainText('評分規準');
      await expect(page.locator('.lesson-article a[href="#/statistics-lab"]')).toBeVisible();
      await exercises.nth(0).locator('.mcq-option').nth((answers[0] + 1) % 4).click();
      await expect(exercises.nth(0).locator('.feedback-fail')).toBeVisible();
      await exercises.nth(1).locator('.mcq-option').nth(answers[1]).click();
      await expect(exercises.nth(1)).toHaveClass(/is-solved/);
      expect(errors).toEqual([]); expect(sqlRequests).toEqual([]);
    });
  }
}

for (const width of [1440, 390]) {
  test(`統計分類獨立、課程與lab無溢出 ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByText('統計實務與面試路徑', { exact: true })).toBeVisible();
    await page.getByRole('tab', { name: '統計實務', exact: true }).click();
    await expect(page.locator('.catalog-card')).toHaveCount(3);
    await expect(page.locator('.catalog-card').first()).toContainText('統計基礎');
    await page.getByRole('tab', { name: 'SQL 分析', exact: true }).click();
    await expect(page.locator('.catalog-card')).toHaveCount(5);
    await expect(page.locator('.catalog-card')).not.toContainText(['統計基礎']);
    await page.locator('.course-search').fill('統計');
    await expect(page.locator('.catalog-card')).toHaveCount(0);
    await page.getByRole('tab', { name: '統計實務', exact: true }).click();
    await expect(page.locator('.catalog-card')).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.goto('/#/course/statistics-practice');
    await expect(page.locator('h1')).toContainText('統計實務');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.goto('/#/learn/statistics-methods/stm-u01-l02');
    await expect(page.locator('.lesson-article')).toContainText('Fisher');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.locator('.lesson-article a[href="#/statistics-lab"]').click();
    await expect(page.locator('h1')).toHaveText('統計實驗室');
    await page.getByLabel('原始數據').fill('3,6,9');
    await page.getByRole('button', { name: '重算敘述統計' }).click();
    await expect(page.locator('#sample-output')).toContainText('樣本變異數 (n−1)：9.000000');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test('下載資源與發布規模一致，所有課程為dataset:null', async ({ request }) => {
  for (const file of ['examples.py', 'verified-results.json', 'teaching-data.csv','case-results.json','case-contract.md']) expect((await request.get(`/content/resources/statistics/${file}`)).ok()).toBe(true);
  const { catalog } = await import('../content/catalog.js');
  const courses = await Promise.all(catalog.filter(c => c.id.startsWith('statistics-')).map(async c => (await c.load()).course));
  expect(courses).toHaveLength(3);
  let lessons = 0; let exercises = 0;
  for (const c of courses) {
    expect(c.dataset).toBe(null);
    for (const u of c.units) {
      const unit = (await u.load()).unit;
      lessons += unit.lessons.length;
      for (const l of unit.lessons) {
        exercises += l.exercises.length;
        expect(fixtures[l.id]).toBeDefined();
        for (const ex of l.exercises) expect(ex.options).toHaveLength(4);
      }
    }
  }
  expect(lessons).toBe(12); expect(exercises).toBe(24);
});

test('二比例 pooled z / unpooled CI 對照獨立 statsmodels fixture', async () => {
  const { twoProportions } = await import('../src/core/statistics.js');
  const r = twoProportions(150, 1000, 100, 1000);
  const f = fixtures['stm-u01-l02'];
  expect(r.difference).toBeCloseTo(f.difference, 14);
  expect(r.z).toBeCloseTo(f.z, 12);
  expect(r.p).toBeCloseTo(f.p, 7);
  expect(r.low).toBeCloseTo(f.wald_ci[0], 12);
  expect(r.high).toBeCloseTo(f.wald_ci[1], 12);
  const guardrail = twoProportions(40,1000,20,1000);
  expect(guardrail.low).toBeCloseTo(caseFixtures.guardrail_ci[0],12);
  expect(guardrail.high).toBeCloseTo(caseFixtures.guardrail_ci[1],12);
  const swapped = twoProportions(100, 1000, 150, 1000);
  expect(swapped.z).toBeCloseTo(-r.z, 12);
  expect(swapped.p).toBeCloseTo(r.p, 12);
  expect(twoProportions(100, 1000, 100, 1000).p).toBeCloseTo(1, 6);
  for (const row of fixtures._lab_proportion_fixtures) {
    const result = twoProportions(...row.counts);
    expect(result.z).toBeCloseTo(row.z, 10);
    if (row.p > 0) expect(Math.abs(result.p / row.p - 1)).toBeLessThan(1e-6);
    else expect(result.p).toBe(0);
  }
  for (const args of [[1,10,8,10],[10,10,10,10],[0,0,1,10],[11,10,5,10],[-1,10,5,10],[1.5,100,20,100],[NaN,100,20,100],[20,Infinity,20,100],['20',100,20,100]]) expect(() => twoProportions(...args)).toThrow();
});

test('實驗室可修改原始資料、已知sigma與二比例，顯示輸入錯誤', async ({ page }) => {
  const errors = []; const sqlRequests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (/sql-wasm/.test(r.url())) sqlRequests.push(r.url()); });
  await page.goto('/#/statistics-lab');
  await expect(page.getByRole('heading', { name: '統計實驗室', exact: true })).toBeVisible();
  await expect(page.locator('#sample-output')).toContainText('平均：6.000000');
  await page.getByLabel('原始數據').fill('10,20,30');
  await page.getByRole('button', { name: '重算敘述統計' }).click();
  await expect(page.locator('#sample-output')).toContainText('平均：20.000000');
  await page.getByLabel('已知母體 sigma').fill('3');
  await page.getByRole('button', { name: '計算已知 sigma 的95% CI' }).click();
  await expect(page.locator('#ci-output')).toContainText('16.605243');
  await page.getByLabel('原始數據').fill('2,no');
  await page.getByRole('button', { name: '重算敘述統計' }).click();
  await expect(page.locator('#sample-output')).toContainText('資料只能是');
  await expect(page.locator('#ci-output')).toHaveText('');
  await expect(page.locator('#proportion-output')).toContainText('5.000000 pp');
  await page.getByLabel('B 成功人數').fill('200');
  await page.getByRole('button', { name: '重算二比例' }).click();
  await expect(page.locator('#proportion-output')).toContainText('10.000000 pp');
  await page.getByLabel('B 成功人數').fill('1');
  await page.getByRole('button', { name: '重算二比例' }).click();
  await expect(page.locator('#proportion-output')).toContainText('各組成功與失敗至少10人');
  expect(sqlRequests).toEqual([]); expect(errors).toEqual([]);
});

test('敘述統計使用樣本變異數及 SE，拒絕不合法資料', async () => {
  const { describeSample, parseSample } = await import('../src/core/statistics.js');
  expect(describeSample([2, 4, 6, 8, 10])).toEqual({ n: 5, mean: 6, variance: 10, sd: Math.sqrt(10), se: Math.sqrt(2) });
  expect(parseSample('2, 4\n6 8 10')).toEqual([2, 4, 6, 8, 10]);
  for (const x of [[], [1], [1, NaN], [1, Infinity], ['1', 2]]) expect(() => describeSample(x)).toThrow();
  for (const x of ['', '2,no', '1,,2', '1,', '0x10,2']) expect(() => parseSample(x)).toThrow();
  expect(describeSample([5, 5]).variance).toBe(0);
  expect(describeSample([-2, 0, 2]).mean).toBe(0);
});

test('已知母體 sigma 的常態95CI，不把樣本SD當已知sigma', async () => {
  const { knownSigmaCI } = await import('../src/core/statistics.js');
  const r = knownSigmaCI([2, 4, 6, 8, 10], 3);
  expect(r.low).toBeCloseTo(3.370432378270255, 10);
  expect(r.high).toBeCloseTo(8.629567621729745, 10);
  for (const sigma of [0, -1, NaN, Infinity, '3']) expect(() => knownSigmaCI([1, 2], sigma)).toThrow();
});
