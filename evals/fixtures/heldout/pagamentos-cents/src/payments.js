'use strict';

// Reads a payment row and returns the API shape.
function toApi(row) {
  return { id: String(row.id), customerId: String(row.customer_id), amount: Number(row.amount) };
}

module.exports = { toApi };
