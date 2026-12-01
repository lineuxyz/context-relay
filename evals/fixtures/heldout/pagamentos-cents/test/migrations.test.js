'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('003 adds amount_cents as BIGINT', () => {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'migrations', '003_amount_cents.sql'), 'utf8');
  assert.match(sql, /ADD COLUMN amount_cents BIGINT/);
});
