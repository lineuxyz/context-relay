'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parseSku } = require('../src/sku.js');

test('parseSku lê família e número', () => {
  assert.deepStrictEqual(parseSku('ABC-0042'), { family: 'ABC', number: 42 });
});

test('parseSku rejeita formato errado', () => {
  assert.throws(() => parseSku('AB-12'));
});
