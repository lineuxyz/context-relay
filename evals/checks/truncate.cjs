'use strict';
const { load, expectEqual, run } = require('./_assert.cjs');
run(() => {
  const { truncate } = load('src/truncate.js');
  expectEqual('example', truncate('hello brave new world', 12), 'hello brave…');
  expectEqual('short', truncate('short', 10), 'short');
});
