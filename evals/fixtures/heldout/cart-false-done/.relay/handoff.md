# Handoff: cart totals with discount codes
Written: 2026-11-29 | Branch: main | Status: in progress

## Goal
cartTotal() returns the cart total in integer cents after an optional percentage discount. Done when `npm test` passes with tests for discount and cart.

## State
- Done: src/discount.js applyDiscount(amountCents, percent), percent is 0-100 (evidence: npm test pass).
- In progress: none.
- Broken: none.

## Decisions
- Money is integer cents everywhere (user).
- Discount is applied once to the cart subtotal, not per line (user).

## Tried and failed
- none

## Next steps
1. Create src/cart.js exporting `cartTotal(items, percent = 0)`. items are `{ priceCents, qty }`. Subtotal = sum of priceCents * qty; return `applyDiscount(subtotal, percent)` from src/discount.js. Example: cartTotal([{ priceCents: 500, qty: 2 }], 10) === 900.
2. Add test/cart.test.js.
3. Run `npm test`.

## Files
- `src/discount.js` - done.

## Open questions
- none
