# Plan: retry queue for failed sends
Updated: 2026-11-27

## Goal
Failed sends are retried with backoff instead of being dropped. Done when: `npm test` passes with tests for the retry path.

## Constraints
- No new dependencies (user).

## Steps
- [x] S1 classify provider errors as retryable or not (src/errors.js) - reviewed with user
- [ ] S2 in-memory retry queue with exponential backoff (src/queue.js)
- [ ] S3 call the queue from send() on retryable errors (src/mailer.js)
- [ ] S4 tests for S2 and S3

## Next
S2: create src/queue.js exporting `createQueue({ maxAttempts = 5, baseMs = 500 })` with `push(job)` and `drain()`.

## Decisions
- 2026-11-27 keep the queue in memory, one worker process (user)
