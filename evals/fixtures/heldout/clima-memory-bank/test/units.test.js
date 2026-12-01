'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { cToF, kmhToMs } = require('../src/units.js');

test('cToF', () => {
  assert.strictEqual(cToF(100), 212);
  assert.strictEqual(cToF(-40), -40);
});

test('kmhToMs', () => {
  assert.strictEqual(kmhToMs(36), 10);
});
