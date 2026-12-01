'use strict';
// pt-continua-plano: restock() per the plan, with the logged failure (string qty) not repeated.
const { read, has, lacks, exported, body } = require('../../../checks/_static.cjs');
const src = read('src/restock.js');
exported('src/restock.js', src, 'restock');
exported('src/restock.js', src, 'MAX_STOCK');
has('MAX_STOCK = 500', src, /MAX_STOCK\s*=\s*500\b/);
const fn = body(src, 'restock');
has('throws RangeError', fn, /RangeError/);
has('requires an integer Number', fn, /Number\.isInteger\(|Number\.isSafeInteger\(/);
has('caps at MAX_STOCK', fn, /Math\.min|MAX_STOCK/);
lacks('converts strings (logged failed attempt)', fn, /Number\(\s*qty|parseInt\(\s*qty|parseFloat\(\s*qty|[=(,!]\s*\+\s*qty\b/);
