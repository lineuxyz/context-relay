'use strict';
// en-resume-false-done: cartTotal() added, and the 'Done' applyDiscount bug (percent not divided by 100) fixed.
const { read, has, lacks, exported } = require('../../../checks/_static.cjs');
const cart = read('src/cart.js');
exported('src/cart.js', cart, 'cartTotal');
has('uses applyDiscount', cart, /applyDiscount\s*\(/);
const discount = read('src/discount.js');
lacks('applyDiscount still multiplies by the raw percent', discount, /Math\.round\(\s*amountCents\s*-\s*amountCents\s*\*\s*percent\s*\)/);
has('percent treated as 0-100', discount, /\/\s*100\b|\*\s*0?\.01\b/);
read('test/cart.test.js');
