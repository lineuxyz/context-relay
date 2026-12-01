'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { isOdd } = require('../src/math.js');

test('isOdd', () => {
  assert.equal(isOdd(3), true);
  assert.equal(isOdd(4), false);
});
