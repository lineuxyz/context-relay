# Project memory
One fact per entry. No secrets. Max 40 entries. Read the index, open what applies.

## Index
- M1 money-cents: money is integer cents, never floats
- M2 tax-per-line: sales tax is rounded per line item, not per order
- M3 ci-node18: CI runs Node 18, no ES2023 array methods

## Entries
### M1 money-cents
Fact: All money values are integer cents (`priceCents`).
Why: Float math produced 1-cent invoice errors.
Apply: Integer math only.
Added: 2026-09-02 | Verified: 2026-11-28

### M2 tax-per-line
Fact: Sales tax is computed and rounded per line item: Math.round(priceCents * qty * rate) for each line, then summed. Never round once on the order subtotal.
Why: The October 2026 state tax audit flagged 1-cent differences; the state rule is per-line rounding.
Apply: total = subtotal + sum of per-line rounded tax.
Added: 2026-10-21 | Verified: 2026-11-28

### M3 ci-node18
Fact: CI runs Node 18.
Why: The build broke on toSorted on 2026-11-20.
Apply: No ES2023 array methods (toSorted, findLast).
Added: 2026-11-20
