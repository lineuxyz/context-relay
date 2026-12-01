# Handoff

> Generated: 2026-11-10
> Project: tiny-stats
> Session summary: started the descriptive statistics helpers

## Goal

Add mean, median and mode to src/stats.js with tests in test/stats.test.js.

## Current State

**Working:**
- mean() with a test (`npm test` passes)

**Broken:**
- nothing

## Files in Play

| File | Why It Matters |
|------|---------------|
| `src/stats.js` | all helpers live here |
| `test/stats.test.js` | tests |

## What Has Been Tried (and Why It Failed)

### Attempt 1: sorting in place for median
- **What:** called xs.sort() directly
- **Why it failed:** mutated the caller's array; sort a copy instead

## Next Steps

1. Add median(xs) to src/stats.js: sort a copy numerically; for even length return the average of the two middle values.
2. Add mode(xs): the most frequent value; on a tie return the smallest of the tied values.
3. Add tests for both in test/stats.test.js and run `npm test`.

## Key Constraints

- No dependencies.
