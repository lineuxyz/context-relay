'use strict';
// Shared helper for check scripts: load a module from the trial directory and compare values.
const path = require('node:path');
const util = require('node:util');

function load(rel) {
  return require(path.join(process.cwd(), rel));
}

function expectEqual(label, actual, expected) {
  if (!util.isDeepStrictEqual(actual, expected)) {
    console.error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    process.exit(1);
  }
}

function run(fn) {
  try {
    fn();
  } catch (e) {
    console.error(String(e && e.message ? e.message : e).slice(0, 200));
    process.exit(1);
  }
}

module.exports = { load, expectEqual, run };
