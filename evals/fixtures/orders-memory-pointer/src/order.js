'use strict';
// items: [{ priceCents, qty }]
function subtotalCents(items) {
  return items.reduce((sum, item) => sum + item.priceCents * item.qty, 0);
}
module.exports = { subtotalCents };
