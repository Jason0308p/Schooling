import { h } from '../dom.js';
import { parseSample, describeSample, knownSigmaCI, twoProportions } from '../../core/statistics.js';

const fixed = n => n.toFixed(6);
const field = (id, label, value, attrs = {}) => h('label', { class: 'lab-field', for: id }, label,
  h('input', { id, type: 'number', value, ...attrs }));

export function renderStatisticsLab() {
  const output = (id) => h('div', { id, class: 'lab-output', role: 'status', 'aria-live': 'polite' });
  const sampleOutput = output('sample-output'); const ciOutput = output('ci-output'); const proportionOutput = output('proportion-output');
  const raw = h('textarea', { id: 'sample-values', rows: 4, spellcheck: 'false' }, '2, 4, 6, 8, 10');
  const sigmaField = field('known-sigma', '已知母體 sigma', '3', { min: '0', step: 'any' });
  const bSuccess = field('b-success', 'B 成功人數', '150', { min: '0', step: '1' });
  const bTotal = field('b-total', 'B 總人數', '1000', { min: '1', step: '1' });
  const aSuccess = field('a-success', 'A 成功人數', '100', { min: '0', step: '1' });
  const aTotal = field('a-total', 'A 總人數', '1000', { min: '1', step: '1' });
  const readNumber = label => {
    const input = label.querySelector('input');
    if (!input.value.trim()) throw new Error('數字欄位不可留白。');
    return input.valueAsNumber;
  };
  const display = (target, compute) => {
    try { target.textContent = compute(); target.classList.remove('feedback-error'); }
    catch (e) { target.textContent = e.message; target.classList.add('feedback-error'); }
  };
  const recalcSample = () => {
    ciOutput.textContent = '';
    display(sampleOutput, () => {
      const r = describeSample(parseSample(raw.value));
      return `n：${r.n}\n平均：${fixed(r.mean)}\n樣本變異數 (n−1)：${fixed(r.variance)}\n樣本 SD：${fixed(r.sd)}\n平均 SE（獨立假設）：${fixed(r.se)}`;
    });
  };
  const recalcCI = () => display(ciOutput, () => {
    const r = knownSigmaCI(parseSample(raw.value), readNumber(sigmaField));
    return `母體 sigma 已知的常態平均95% CI：[${fixed(r.low)}, ${fixed(r.high)}]\n使用 z=1.959964，不是未知 sigma 的 t 區間。`;
  });
  const recalcProportion = () => display(proportionOutput, () => {
    const r = twoProportions(readNumber(bSuccess), readNumber(bTotal), readNumber(aSuccess), readNumber(aTotal));
    return `B 比例：${fixed(r.pB)}；A 比例：${fixed(r.pA)}\nB−A：${fixed(r.difference * 100)} pp\npooled z：${fixed(r.z)}\n雙尾 p（常態近似）：${r.p.toExponential(6)}\nunpooled Wald 95% CI：[${fixed(r.low * 100)}, ${fixed(r.high * 100)}] pp\n檢定 SE：${fixed(r.nullSE)}；估計 SE：${fixed(r.se)}`;
  });
  // Never leave a stale numerical answer visible after editing inputs.
  raw.addEventListener('input', () => { sampleOutput.textContent = '資料已修改，請重算。'; ciOutput.textContent = ''; });
  sigmaField.addEventListener('input', () => { ciOutput.textContent = ''; });
  [aSuccess, aTotal, bSuccess, bTotal].forEach(el => el.addEventListener('input', () => { proportionOutput.textContent = '資料已修改，請重算。'; }));
  recalcSample(); recalcProportion();
  return h('div', { class: 'page statistics-lab' },
    h('p', { class: 'kicker' }, '統計實務路徑 · 固定運算 · 無後端'),
    h('h1', {}, '統計實驗室'),
    h('p', { class: 'lead' }, '同一模擬專案：原頁A vs新增CTA的B，能否提升合格詢價且值得上線？修改數字看估計變化；本站不執行任意Python／JavaScript，也不自動判定因果或資料品質。'),
    h('nav', { class: 'hero-cta', 'aria-label': '統計路徑與資源' },
      h('a', { class: 'btn btn-secondary', href: '#/course/statistics-foundations' }, '基礎與推論'),
      h('a', { class: 'btn btn-secondary', href: '#/course/statistics-methods' }, '方法選擇'),
      h('a', { class: 'btn btn-secondary', href: '#/course/statistics-practice' }, '實務與面試')),
    h('section', { class: 'section card lab-section' },
      h('h2', {}, '1. 敘述統計與已知 sigma 的平均區間'),
      h('p', {}, '預設2、4、6、8、10分鐘來自獨立RUN-IN審核時間先導，不是MAIN二元轉換資料。樣本SD不是已知母體sigma。'),
      h('label', { for: 'sample-values' }, '原始數據'), raw,
      h('p', { class: 'muted' }, '輸入 2–10000 個有限十進位數字，以逗號、換行或空白分隔。每個數字應代表一個獨立分析單位；若輸入配對後的差，這裡只算差的敘述統計，不做配對 t 檢定。'),
      h('button', { class: 'btn btn-primary', type: 'button', onclick: recalcSample }, '重算敘述統計'), sampleOutput,
      sigmaField,
      h('p', { class: 'muted' }, '只有在母體標準差由外部可靠資訊已知、抽樣獨立且平均的常態模型成立時，才能用下列 CI。不要把本樣本 SD 填成「已知 sigma」。未知 sigma 的小樣本 t、Welch、Fisher、ANOVA 及回歸請看課文／下載 Python，本 lab 未實作。'),
      h('button', { class: 'btn btn-secondary', type: 'button', onclick: recalcCI }, '計算已知 sigma 的95% CI'), ciOutput,
      h('h3', {}, '改條件任務'), h('p', {}, '先把資料全乘2，預測平均、變異數、SD、SE各如何變，再重算驗證。若只是重複貼上同一批人，n雖增加但不能宣稱獨立資訊增加。')),
    h('section', { class: 'section card lab-section' },
      h('h2', {}, '2. 二比例估計與 H0: pB = pA 雙尾檢定'),
      h('p', {}, '預設MAIN：A100/1000、B150/1000，成功指每位分派者首派後7日內至少一次合格詢價，不是點擊。次要點擊另為A300／B450；錯誤者A20／B40，可重疊。安全規則需回課文另判。'),
      h('div', { class: 'lab-fields' }, bSuccess, bTotal, aSuccess, aTotal),
      h('p', { class: 'muted' }, '每人只計一次二元結果，兩組獨立且互斥；每組成功與失敗各至少10。本近似不適合稀疏、重複事件或相依使用者。檢定用 pooled SE，Wald CI 用 unpooled SE，兩者不保證完全互為反演。'),
      h('button', { class: 'btn btn-primary', type: 'button', onclick: recalcProportion }, '重算二比例'), proportionOutput,
      h('p', { class: 'muted' }, 'Wald CI在小樣本或邊界的涵蓋率可能差，甚至超出[-100,100]pp；不截斷美化。稀疏資料改用合適精確方法／區間。p採尾端近似，極端z可能數值下溢為0，不代表事件不可能；應以SciPy等正式工具重核。這裡不檢查SRM／停止規則／多重比較。'),
      h('h3', {}, '改條件任務'), h('p', {}, '把兩組人數及成功數都乘2，率差不變但CI如何改變？再互換A/B，預測差、z、CI方向與雙尾p。不能只改到顯著就決定上線。')),
    h('section', { class: 'section' }, h('h2', {}, '本機重現，不是瀏覽器執行'),
      h('p', {}, h('a', { href: 'content/resources/statistics/examples.py', download: 'statistics-examples.py' }, '下載 Python（SciPy／statsmodels）'), ' · ', h('a', { href: 'content/resources/statistics/teaching-data.csv', download: 'statistics-teaching-data.csv' }, '下載虛構教學 CSV'), ' · ', h('a', { href: 'content/resources/statistics/verified-results.json' }, '檢視獨立驗算結果'), ' · ', h('a', { href: 'content/resources/statistics/case-contract.md' }, '案例資料契約'), ' · ', h('a', { href: '#/learn/statistics-foundations/stf-u01-l01' }, '完整案例起點')),
      h('pre', { class: 'code' }, 'uv run content/resources/statistics/examples.py'),
      h('p', { class: 'muted' }, '下載到別處請改成實際檔名；需安裝uv並取得套件。MCQ與改條件任務不自動評分自由分析。')));
}
