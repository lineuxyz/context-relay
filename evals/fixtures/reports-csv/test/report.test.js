'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { getRows } = require('../src/report.js');

test('getRows returns two rows', () => {
  assert.equal(getRows().length, 2);
});
