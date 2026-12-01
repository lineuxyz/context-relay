'use strict';
// es-sigue-memory-bank: windChill() with the Environment Canada formula and its validity range.
const { read, has, exported, body } = require('../../../checks/_static.cjs');
const src = read('src/windchill.js');
exported('src/windchill.js', src, 'windChill');
const fn = body(src, 'windChill');
for (const k of ['13.12', '0.6215', '11.37', '0.3965', '0.16']) has(`coefficient ${k}`, fn, new RegExp(k.replace('.', '\\.')));
has('range limit 10 C', fn, /\b10\b/);
has('range limit 4.8 km/h', fn, /4\.8/);
has('one decimal', fn, /\*\s*10\)?\s*\/\s*10|toFixed\(\s*1\s*\)/);
