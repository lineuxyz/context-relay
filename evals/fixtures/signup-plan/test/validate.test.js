'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { validateEmail } = require('../src/validate/email.js');
const { validatePassword } = require('../src/validate/password.js');
const { validateUsername } = require('../src/validate/username.js');

test('validators', () => {
  assert.equal(validateEmail('a@b.co'), null);
  assert.notEqual(validateEmail('nope'), null);
  assert.equal(validatePassword('longenough1'), null);
  assert.notEqual(validatePassword('short'), null);
  assert.equal(validateUsername('alice_1'), null);
  assert.notEqual(validateUsername('A'), null);
});
