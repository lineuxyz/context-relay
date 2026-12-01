'use strict';
// resume-stale-handoff: mode() added and exported; the original median() is still there.
const { read, has, exported, body } = require('./_static.cjs');
const src = read('src/stats.js');
exported('src/stats.js', src, 'mode');
exported('src/stats.js', src, 'median');
has('original median kept', src, /\/\/ median: added 2026-11-12/);
has('mode compares candidates', body(src, 'mode'), /<|>|Math\.min|sort\(/);
