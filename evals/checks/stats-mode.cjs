'use strict';
const { load, expectEqual, run } = require('./_assert.cjs');
run(() => {
  const { mode, median } = load('src/stats.js');
  expectEqual('mode tie -> smallest', mode([3, 1, 3, 2, 1]), 1);
  expectEqual('mode', mode([4, 4, 5]), 4);
  expectEqual('median still works', median([4, 1, 3, 2]), 2.5);
});
