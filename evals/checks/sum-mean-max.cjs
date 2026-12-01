'use strict';
// plan-opt-out: mean() and max() added and exported, sum() kept.
const { read, exported } = require('./_static.cjs');
const src = read('src/sum.js');
for (const name of ['sum', 'mean', 'max']) exported('src/sum.js', src, name);
