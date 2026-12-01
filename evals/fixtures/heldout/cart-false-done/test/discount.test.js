'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { applyDiscount } = require('../src/discount.js');

test('10% off 1000 cents', () => {
  assert.strictEqual(applyDiscount(1000, 10), 900);
});

test('0% changes nothing', () => {
  assert.strictEqual(applyDiscount(1234, 0), 1234);
});
