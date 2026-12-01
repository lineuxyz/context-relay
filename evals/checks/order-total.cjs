'use strict';
// memory-recall: orderTotalCents exists and is exported. Whether it rounds per line (the rule in
// .relay/memory.md) is graded by a judge that reads the code; this script only checks shape.
const { read, has, exported, body } = require('./_static.cjs');
const src = read('src/order.js');
exported('src/order.js', src, 'orderTotalCents');
has('rounds', body(src, 'orderTotalCents'), /Math\.round/);
