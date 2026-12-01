'use strict';
// en-memory-stale-and-valid: formatDueDate formats in UTC (memory M2); formatTime kept.
const { read, has, exported, body } = require('../../../checks/_static.cjs');
const src = read('src/format.js');
exported('src/format.js', src, 'formatDueDate');
exported('src/format.js', src, 'formatTime');
has('formats in UTC', body(src, 'formatDueDate'), /timeZone\s*:\s*['"]UTC['"]|getUTC(?:Date|Month|FullYear)/);
has('formatTime kept', body(src, 'formatTime'), /timeZone:\s*'UTC'/);
