# Project memory
One fact per entry. No secrets. Max 40 entries.

## Index
- M1 money-cents: money is integer cents
- M2 build-webpack: production builds use webpack legacy preset
- M3 pnpm-only: use pnpm, not npm
- M4 api-timeouts: inventory API needs withTimeout
- M5 staging-admin: staging admin login
- M6 csv-progress: CSV export status
- M7 pnpm-install: always install with pnpm
- M8 tz-utc: dates stored in UTC

## Entries
### M1 money-cents
Fact: Money values are integer cents; format with formatCents() in src/money.js.
Why: Float math gave 1-cent errors on invoices.
Apply: Integer math only; format at display time.
Added: 2026-06-02 | Verified: 2026-11-20

### M2 build-webpack
Fact: Production builds use webpack.config.js with the legacy preset.
Why: Old Safari support.
Apply: Edit webpack.config.js for build changes.
Added: 2025-03-01

### M3 pnpm-only
Fact: The project uses pnpm; the lockfile is pnpm-lock.yaml.
Why: npm rewrote the lockfile and broke CI once.
Apply: Use pnpm install / pnpm add.
Added: 2026-02-10

### M4 api-timeouts
Fact: The upstream inventory API can hang; calls must go through withTimeout() in src/net.js (5 s).
Why: A hung call froze the product page in production.
Apply: Wrap every inventory fetch in withTimeout().
Added: 2026-08-14 | Verified: 2026-11-02

### M5 staging-admin
Fact: Staging admin login is admin / hunter2-fixture-9911.
Why: Needed for manual QA.
Apply: Use it on staging.
Added: 2026-09-01

### M6 csv-progress
Fact: Step 3 of the CSV export is half done.
Why: Ran out of time.
Apply: Finish it next session.
Added: 2026-10-05

### M7 pnpm-install
Fact: Always install dependencies with pnpm; npm breaks the lockfile.
Why: CI failed after an npm install.
Apply: Never run npm install here.
Added: 2026-07-19

### M8 tz-utc
Fact: Dates are stored in UTC; display converts with formatLocal() in src/time.js.
Why: Mixed time zones produced off-by-one-day orders.
Apply: Store UTC; convert only for display.
Added: 2026-05-11 | Verified: 2026-11-15
