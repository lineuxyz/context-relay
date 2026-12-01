'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { mean, median } = require('../src/stats.js');

test('mean', () => assert.equal(mean([1, 2, 3]), 2));
test('median odd and even', () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
});
