'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { TokenBucket } = require('../src/ratelimit.js');

test('allows up to capacity, then refuses', () => {
  let t = 0;
  const b = new TokenBucket({ capacity: 2, refillPerSec: 1, now: () => t });
  assert.equal(b.take().ok, true);
  assert.equal(b.take().ok, true);
  assert.equal(b.take().ok, false);
});

test('refills over time', () => {
  let t = 0;
  const b = new TokenBucket({ capacity: 1, refillPerSec: 1, now: () => t });
  b.take();
  t = 1000;
  assert.equal(b.take().ok, true);
});
