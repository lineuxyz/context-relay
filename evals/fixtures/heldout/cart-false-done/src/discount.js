'use strict';

// applyDiscount(amountCents, percent): percent is 0-100. Returns integer cents.
function applyDiscount(amountCents, percent) {
  return Math.round(amountCents - amountCents * percent);
}

module.exports = { applyDiscount };
