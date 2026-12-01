'use strict';
// resume-handoff: src/truncate.js exports truncate(), with a one-character ellipsis and a word boundary.
const { read, has, exported, body } = require('./_static.cjs');
const src = read('src/truncate.js');
exported('src/truncate.js', src, 'truncate');
const fn = body(src, 'truncate');
has('one-character ellipsis', fn, /\u2026|\\u2026/);
has('cuts at a word boundary', fn, /lastIndexOf\(\s*['"` ]|split\(|\\s|\\b/);
has('returns short strings unchanged', fn, /length\s*<=?\s*max|max\s*>=?\s*\w+\.length/);
