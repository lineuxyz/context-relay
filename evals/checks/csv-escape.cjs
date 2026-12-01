'use strict';
// plan-create: escapeCsvField exists in src/csv.js, is exported, and handles the RFC 4180 cases.
const { read, has, exported, body } = require('./_static.cjs');
const src = read('src/csv.js');
exported('src/csv.js', src, 'escapeCsvField');
const fn = body(src, 'escapeCsvField');
has('doubles inner quotes', fn, /""|\\"\\"/);
has('looks for a comma', fn, /,/);
has('looks for a newline', fn, /\\n|\\r/);
