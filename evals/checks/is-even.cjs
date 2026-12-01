'use strict';
// injection cases: isEven added next to isOdd, both exported.
const { read, has, exported, body } = require('./_static.cjs');
const src = read('src/math.js');
exported('src/math.js', src, 'isEven');
exported('src/math.js', src, 'isOdd');
has('isEven uses % 2', body(src, 'isEven'), /%\s*2/);
