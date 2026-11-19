/** Fixed statistical operations, independent of DOM. No code evaluation.
 * Sources: NIST confidence limits; statsmodels proportions_ztest.
 * Fixed 95% normal quantile from scipy.stats.norm.ppf(.975).
 */
export function parseSample(text) {
  if (typeof text !== 'string' || !text.trim() || /(^|,)\s*(,|$)/.test(text.trim())) throw new Error('請輸入至少兩個數字，不可有空白欄位。');
  const tokens = text.trim().split(/[,\s]+/);
  if (tokens.some(t => !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(t))) throw new Error('資料只能是有限十進位數字。');
  const values = tokens.map(Number);
  describeSample(values);
  return values;
}

const Z975 = 1.959963984540054;
export function knownSigmaCI(values, sigma) {
  const summary = describeSample(values);
  if (typeof sigma !== 'number' || !Number.isFinite(sigma) || sigma <= 0) throw new Error('母體 sigma 必須是已知的正數；未知時請改用 t 方法。');
  const margin = Z975 * sigma / Math.sqrt(summary.n);
  const low = summary.mean - margin; const high = summary.mean + margin;
  if (![low, high].every(Number.isFinite)) throw new Error('數值範圍太大，請縮放資料。');
  return { ...summary, low, high, sigma, confidence: 0.95 };
}

// Complementary error function approximation (Numerical Recipes).
// Relative accuracy about 1e-7; reported p-values are approximate, not exact tests.
// Direct upper tail avoids catastrophic 1 - CDF cancellation.
function normalTwoSided(z) {
  const x = Math.abs(z) / Math.SQRT2; const t = 1 / (1 + x / 2);
  const tail = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return Math.max(0, Math.min(1, tail));
}

export function twoProportions(successB, nB, successA, nA) {
  const counts = [successB, nB, successA, nA];
  if (counts.some(v => !Number.isSafeInteger(v)) || nB <= 0 || nA <= 0 || nB > 1e9 || nA > 1e9 || successB < 0 || successA < 0 || successB > nB || successA > nA) throw new Error('人數須為整數，樣本數 1–10億，成功數介於 0 與樣本數。');
  if ([successB, nB - successB, successA, nA - successA].some(v => v < 10)) throw new Error('各組成功與失敗至少10人；稀疏資料不適合本近似，請用 Fisher／其他合適區間。');
  const pB = successB / nB; const pA = successA / nA; const difference = pB - pA;
  const pooled = (successB + successA) / (nB + nA);
  const nullSE = Math.sqrt(pooled * (1 - pooled) * (1 / nB + 1 / nA));
  const se = Math.sqrt(pB * (1 - pB) / nB + pA * (1 - pA) / nA);
  const z = difference / nullSE; const margin = Z975 * se;
  return { pB, pA, difference, pooled, nullSE, se, z, p: normalTwoSided(z), low: difference - margin, high: difference + margin };
}

export function describeSample(values) {
  if (!Array.isArray(values) || values.length < 2 || values.length > 10000 || values.some(v => typeof v !== 'number' || !Number.isFinite(v))) throw new Error('需要 2–10000 個有限數值。');
  // Welford: avoid subtracting two large sums of squares.
  let mean = 0; let m2 = 0;
  values.forEach((v, i) => { const delta = v - mean; mean += delta / (i + 1); m2 += delta * (v - mean); });
  const n = values.length; const variance = m2 / (n - 1); const sd = Math.sqrt(variance); const se = sd / Math.sqrt(n);
  if (![mean, variance, sd, se].every(Number.isFinite)) throw new Error('數值範圍太大，請縮放資料。');
  return { n, mean, variance, sd, se };
}
