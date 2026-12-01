'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { slugify } = require('../src/slugify.js');

test('slugify keeps accented letters as plain letters', () => {
  assert.equal(slugify('Crème Brûlée!'), 'creme-brulee');
});
