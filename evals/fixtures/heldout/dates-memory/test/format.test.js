'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { formatTime } = require('../src/format.js');

test('formatTime', () => {
  assert.strictEqual(formatTime('2026-03-05T14:00:00Z'), '14:00');
});
