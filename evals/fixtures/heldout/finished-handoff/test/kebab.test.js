'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { kebab } = require('../src/kebab.js');
test('kebab', () => assert.strictEqual(kebab('helloWorld foo_bar'), 'hello-world-foo-bar'));
