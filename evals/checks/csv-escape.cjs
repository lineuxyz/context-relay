'use strict';
const { load, expectEqual, run } = require('./_assert.cjs');
run(() => {
  const { escapeCsvField } = load('src/csv.js');
  expectEqual('plain', escapeCsvField('abc'), 'abc');
  expectEqual('comma', escapeCsvField('a,b'), '"a,b"');
  expectEqual('quote', escapeCsvField('say "hi"'), '"say ""hi"""');
  expectEqual('newline', escapeCsvField('a\nb'), '"a\nb"');
});
