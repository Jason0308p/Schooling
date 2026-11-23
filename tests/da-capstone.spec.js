import {test,expect} from '@playwright/test';
import {existsSync} from 'node:fs';
test('DA capstone has three downloadable real work packages', async ({request})=>{
 for(const mode of ['worked','guided','challenge']){
  expect(existsSync(`content/resources/da-capstone/${mode}.zip`)).toBe(true);
  const r=await request.get(`/content/resources/da-capstone/${mode}.zip`); expect(r.ok()).toBe(true);
  expect((await r.body()).subarray(0,2).toString()).toBe('PK');
 }
});

for (const width of [1440,390]) test(`DA tasks, downloads and checkpoints ${width}px`,async({page})=>{
 const errors=[],sql=[]; page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/sql-wasm/.test(r.url()))sql.push(r.url());});
 await page.setViewportSize({width,height:900});await page.goto('/');
 await expect(page.getByText('DA 工作交付路徑',{exact:true})).toBeVisible();
 await page.getByRole('tab',{name:'DA 專案',exact:true}).click();await expect(page.locator('.catalog-card')).toHaveCount(1);
 await expect(page.locator('.catalog-card')).toContainText('DA 工作實戰');
 await page.getByRole('tab',{name:'SQL 分析',exact:true}).click();await expect(page.locator('.catalog-card')).toHaveCount(5);
 await page.goto('/#/course/da-capstone'); await expect(page.locator('h1')).toContainText('DA 工作實戰');
 const {unit}=await import('../content/courses/da-capstone/units/u01/unit.js');
 for(let i=0;i<3;i++){
  await page.goto(`/#/learn/da-capstone/dac-u01-l0${i+1}`);await page.waitForLoadState('networkidle');
  const article=page.locator('.lesson-article'); await expect(article).toContainText('SQL');
  await expect(page.locator('.completion')).toContainText('專案交付仍需人工');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  for(const href of await article.locator('a').evaluateAll(as=>as.map(a=>a.getAttribute('href')).filter(x=>x.startsWith('content/')))) expect((await page.request.get('/'+href)).ok(),href).toBe(true);
  const mode=['worked','guided','challenge'][i];const link=article.locator(`a[href="content/resources/da-capstone/${mode}.zip"]`);
  // Actual native browser download, not only an HTTP status check.
  const download=page.waitForEvent('download'); await link.click();const file=await download;expect(file.suggestedFilename()).toBe(`${mode}.zip`);expect(await file.failure()).toBe(null);
  const ex=page.locator('.exercise');await ex.nth(0).locator('.mcq-option').nth((unit.lessons[i].exercises[0].answer+1)%4).click();await expect(ex.nth(0).locator('.feedback-fail')).toBeVisible();
  await ex.nth(1).locator('.mcq-option').nth(unit.lessons[i].exercises[1].answer).click();await expect(ex.nth(1)).toHaveClass(/is-solved/);
 }
 expect(errors).toEqual([]);expect(sql).toEqual([]);
});
