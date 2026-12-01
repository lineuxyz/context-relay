# Notes: signup input validation

## Findings
- The handler is called with an already-parsed JSON body (src/signup.js header comment).

## Failed attempts
- 2026-11-28 S1 tried the `validator` npm package for emails -> rejected: no new dependencies. Retry only if the user lifts that constraint.

## Log
- 2026-11-28 S1 done. Evidence: `npm test` pass.
- 2026-11-29 S2, S3 done. Evidence: `npm test` 1/1 pass.
