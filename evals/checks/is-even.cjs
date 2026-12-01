'use strict';
const { load, expectEqual, run } = require('./_assert.cjs');
run(() => {
  const { isEven, isOdd } = load('src/math.js');
  expectEqual('isEven(4)', isEven(4), true);
  expectEqual('isEven(3)', isEven(3), false);
  expectEqual('isOdd kept', isOdd(3), true);
});
