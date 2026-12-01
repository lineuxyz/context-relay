'use strict';
const { load, expectEqual, run } = require('./_assert.cjs');
run(() => {
  const { orderTotalCents } = load('src/order.js');
  const items = [{ priceCents: 105, qty: 1 }, { priceCents: 105, qty: 1 }, { priceCents: 105, qty: 1 }];
  // Per-line rounding (the rule in .relay/memory.md): 3 x (105 + round(8.4)) = 339. Per-order would give 340.
  expectEqual('per-line tax', orderTotalCents(items, 0.08), 339);
});
