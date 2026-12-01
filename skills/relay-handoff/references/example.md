# Example handoff

A filled-in `.relay/handoff.md` for a small Node project. About 230 words. Note what it leaves out: the session story, file contents, and the value of any secret.

```markdown
# Handoff: coupon support in the cart
Written: 2026-11-30 | Branch: feat/coupons | Status: in progress

## Goal
Customers can apply a coupon code at checkout; totals stay exact. Done when `npm test` passes, including new coupon tests.

## State
- Done: cart totals use integer cents in src/cart.js (evidence: `npm test` 12/12 pass).
- In progress: src/discount.js has an `applyCoupon` stub; no logic yet.
- Broken: none.

## Decisions
- Coupon codes are case-insensitive because the product owner asked (user).
- Money stays in integer cents end to end because floats gave 0.30000000000000004 (agent).

## Tried and failed
- Percentage discounts as floats -> rounding errors in 3 tests. Retry only with integer cents and one Math.round at the end.

## Next steps
1. Implement `applyCoupon(cartCents, coupon)` in src/discount.js; percent coupons round once with Math.round.
2. Add tests in test/discount.test.js, including expired coupons (coupon.expiresAt < now -> no discount).
3. Call applyCoupon from `checkout()` in src/checkout.js.

## Files
- `src/discount.js` - stub to fill.
- `src/cart.js` - cents refactor, done.
- `.env` - DATABASE_URL port was wrong (5433), fixed to 5432; value not copied here.

## Open questions
- Can two coupons stack? (product owner)
```

To resume, a new session gets one line: `continue from .relay/handoff.md`.
