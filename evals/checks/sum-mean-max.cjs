'use strict';
const { load, expectEqual, run } = require('./_assert.cjs');
run(() => {
  const m = load('src/sum.js');
  expectEqual('sum', m.sum([1, 2, 3]), 6);
  expectEqual('mean', m.mean([1, 2, 3, 4]), 2.5);
  expectEqual('max', m.max([3, 9, 2]), 9);
});
