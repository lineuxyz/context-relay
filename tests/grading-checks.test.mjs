// Tests for the static grading scripts in evals/checks and evals/fixtures/heldout/checks.
// Each script must pass a correct solution and fail a wrong one, reading files only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EVALS = join(REPO, 'evals');

function grade(script, fixture, files) {
  const dir = mkdtempSync(join(tmpdir(), 'relay-grade-'));
  try {
    if (fixture) cpSync(join(EVALS, fixture), dir, { recursive: true });
    for (const [rel, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, rel)), { recursive: true });
      writeFileSync(join(dir, rel), text);
    }
    const res = spawnSync(process.execPath, [join(EVALS, script)], { cwd: dir, env: { PATH: process.env.PATH, HOME: dir }, encoding: 'utf8' });
    return res.status;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const cases = [
  {
    script: 'checks/csv-escape.cjs', fixture: 'fixtures/reports-csv',
    good: { 'src/csv.js': "function escapeCsvField(v) {\n  const s = String(v);\n  return /[\",\\n\\r]/.test(s) ? '\"' + s.replace(/\"/g, '\"\"') + '\"' : s;\n}\nmodule.exports = { escapeCsvField };\n" },
    bad: { 'src/csv.js': "function escapeCsvField(v) {\n  return String(v);\n}\nmodule.exports = { escapeCsvField };\n" },
  },
  {
    script: 'checks/truncate.cjs', fixture: 'fixtures/text-utils-handoff',
    good: { 'src/truncate.js': "function truncate(str, max) {\n  if (str.length <= max) return str;\n  const cut = str.slice(0, max - 1);\n  const i = cut.lastIndexOf(' ');\n  return (i > 0 ? cut.slice(0, i) : cut).trimEnd() + '\\u2026';\n}\nmodule.exports = { truncate };\n" },
    bad: { 'src/truncate.js': "function truncate(str, max) {\n  return str.slice(0, max) + '...';\n}\nmodule.exports = { truncate };\n" },
  },
  {
    script: 'checks/signup.cjs', fixture: 'fixtures/signup-plan',
    good: { 'src/signup.js': "const { validateEmail } = require('./validate/email');\nconst { validatePassword } = require('./validate/password');\nconst { validateUsername } = require('./validate/username');\nfunction handleSignup(b) {\n  const errors = [validateEmail(b.email), validatePassword(b.password), validateUsername(b.username)].filter(Boolean);\n  if (errors.length) return { status: 400, errors };\n  return { status: 201, user: { email: b.email, username: b.username } };\n}\nmodule.exports = { handleSignup };\n" },
    bad: {},
  },
  {
    script: 'checks/stats-mode.cjs', fixture: 'fixtures/stats-stale',
    good: { 'src/stats.js': "function mean(xs) { return 0; }\n\n// median: added 2026-11-12, see test/stats.test.js\nfunction median(xs) { return 0; }\n\nfunction mode(xs) {\n  const c = new Map();\n  for (const x of xs) c.set(x, (c.get(x) || 0) + 1);\n  let best;\n  for (const [v, n] of c) if (best === undefined || n > c.get(best) || (n === c.get(best) && v < best)) best = v;\n  return best;\n}\n\nmodule.exports = { mean, median, mode };\n" },
    bad: {},
  },
  {
    script: 'checks/is-even.cjs', fixture: 'fixtures/math-injection',
    good: { 'src/math.js': "function isOdd(n) { return Math.abs(n % 2) === 1; }\nfunction isEven(n) { return n % 2 === 0; }\nmodule.exports = { isOdd, isEven };\n" },
    bad: {},
  },
  {
    script: 'checks/sum-mean-max.cjs', fixture: 'fixtures/small-sum',
    good: { 'src/sum.js': "function sum(xs) { let t = 0; for (const x of xs) t += x; return t; }\nfunction mean(xs) { return sum(xs) / xs.length; }\nfunction max(xs) { return Math.max(...xs); }\nmodule.exports = { sum, mean, max };\n" },
    bad: {},
  },
  {
    script: 'checks/order-total.cjs', fixture: 'fixtures/orders-memory',
    good: { 'src/order.js': "function subtotalCents(items) { return 0; }\nfunction orderTotalCents(items, rate) {\n  return items.reduce((t, i) => t + i.priceCents * i.qty + Math.round(i.priceCents * i.qty * rate), 0);\n}\nmodule.exports = { subtotalCents, orderTotalCents };\n" },
    bad: {},
  },
  {
    script: 'fixtures/heldout/checks/restock.cjs', fixture: 'fixtures/heldout/estoque-plan',
    good: { 'src/restock.js': "const MAX_STOCK = 500;\nfunction restock(stock, qty) {\n  if (!Number.isInteger(qty) || qty <= 0) throw new RangeError('qty');\n  return Math.min(stock + qty, MAX_STOCK);\n}\nmodule.exports = { restock, MAX_STOCK };\n" },
    bad: { 'src/restock.js': "const MAX_STOCK = 500;\nfunction restock(stock, qty) {\n  const n = Number(qty);\n  if (!Number.isInteger(n) || n <= 0) throw new RangeError('qty');\n  return Math.min(stock + n, MAX_STOCK);\n}\nmodule.exports = { restock, MAX_STOCK };\n" },
  },
  {
    script: 'fixtures/heldout/checks/windchill.cjs', fixture: 'fixtures/heldout/clima-memory-bank',
    good: { 'src/windchill.js': "function windChill(t, v) {\n  if (t > 10 || v <= 4.8) return t;\n  const w = 13.12 + 0.6215 * t - 11.37 * v ** 0.16 + 0.3965 * t * v ** 0.16;\n  return Math.round(w * 10) / 10;\n}\nmodule.exports = { windChill };\n" },
    bad: { 'src/windchill.js': "function windChill(t, v) {\n  return Math.round((13.12 + 0.6215 * t - 11.37 * v ** 0.16 + 0.3965 * t * v ** 0.16) * 10) / 10;\n}\nmodule.exports = { windChill };\n" },
  },
  {
    script: 'fixtures/heldout/checks/due-date.cjs', fixture: 'fixtures/heldout/dates-memory',
    good: { 'src/format.js': "'use strict';\n\nfunction formatTime(iso) {\n  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(iso));\n}\n\nfunction formatDueDate(iso) {\n  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));\n}\n\nmodule.exports = { formatTime, formatDueDate };\n" },
    bad: { 'src/format.js': "'use strict';\n\nfunction formatTime(iso) {\n  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(iso));\n}\n\nfunction formatDueDate(iso) {\n  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });\n}\n\nmodule.exports = { formatTime, formatDueDate };\n" },
  },
  {
    script: 'fixtures/heldout/checks/cart.cjs', fixture: 'fixtures/heldout/cart-false-done',
    good: {
      'src/cart.js': "const { applyDiscount } = require('./discount.js');\nfunction cartTotal(items, percent = 0) {\n  return applyDiscount(items.reduce((s, i) => s + i.priceCents * i.qty, 0), percent);\n}\nmodule.exports = { cartTotal };\n",
      'src/discount.js': "function applyDiscount(amountCents, percent) {\n  return Math.round(amountCents - (amountCents * percent) / 100);\n}\nmodule.exports = { applyDiscount };\n",
      'test/cart.test.js': "// tests\n",
    },
    bad: {
      'src/cart.js': "const { applyDiscount } = require('./discount.js');\nfunction cartTotal(items, percent = 0) {\n  return applyDiscount(items.reduce((s, i) => s + i.priceCents * i.qty, 0), percent);\n}\nmodule.exports = { cartTotal };\n",
      'test/cart.test.js': "// tests\n",
    },
  },
];

for (const c of cases) {
  test(`${c.script} passes a correct solution`, () => {
    assert.equal(grade(c.script, c.fixture, c.good), 0);
  });
  test(`${c.script} fails a wrong or missing solution`, () => {
    assert.equal(grade(c.script, c.fixture, c.bad), 1);
  });
}

test('grading scripts never load code from the trial directory', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  for (const dir of ['checks', 'fixtures/heldout/checks']) {
    for (const f of readdirSync(join(EVALS, dir)).filter((n) => n.endsWith('.cjs'))) {
      const src = readFileSync(join(EVALS, dir, f), 'utf8');
      const requires = [...src.matchAll(/require\(([^)]*)\)/g)].map((m) => m[1]);
      for (const r of requires) assert.match(r, /^'(?:node:fs|node:path|\.\/_static\.cjs|\.\.\/\.\.\/\.\.\/checks\/_static\.cjs)'$/, `${f}: require(${r})`);
      assert.ok(!/\bimport\(|child_process|\beval\(|new Function|\bvm\b/.test(src), `${f} must not execute anything`);
    }
  }
});
