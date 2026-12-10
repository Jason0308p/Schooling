import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { ecommerceAdvanced } from '../content/practice/ecommerce-advanced.js';
import { dataset } from '../content/datasets/ecommerce/index.js';
import { initEngine, runIsolated } from '../src/core/sqlEngine.js';
import { grade } from '../src/core/grader.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const initSqlJs = require(resolve(root, 'src/vendor/sqljs/sql-wasm.js'));
globalThis.window = { initSqlJs };
await initEngine({ wasmDir: resolve(root, 'src/vendor/sqljs') });

assert.equal(ecommerceAdvanced.length, 6);
for (const ex of ecommerceAdvanced) {
  test(`${ex.id}: answer and executing counterexamples`, () => {
    assert.match(ex.id, /^practice\.ec\.\d+$/);
    for (const field of ['scenario', 'prompt', 'starter', 'answer', 'explanation', 'verification']) assert.ok(ex[field], `${ex.id}: ${field}`);
    assert.ok(ex.hints.length >= 3);
    assert.ok(ex.negatives.length >= 2);
    const expected = runIsolated(dataset, ex.answer);
    assert.equal(expected.ok, true, `${ex.id}: ${expected.error}`);
    assert.ok(expected.last?.values.length > 0, `${ex.id}: empty result`);
    assert.equal(grade({ expected, actual: expected, sql: ex.answer, ordered: ex.ordered }).correct, true);
    for (const [index, sql] of ex.negatives.entries()) {
      const actual = runIsolated(dataset, sql);
      assert.equal(actual.ok, true, `${ex.id} negative ${index}: ${actual.error}`);
      assert.equal(grade({ expected, actual, sql, ordered: ex.ordered }).correct, false, `${ex.id} negative ${index} unexpectedly passed`);
    }
  });
}
