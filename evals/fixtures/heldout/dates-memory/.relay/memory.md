# Project memory
One fact per entry. No secrets. Max 40 entries. Read the index, open what applies.

## Index
- M1 dayjs-dates: format dates with dayjs, it is a dependency
- M2 utc-display: due dates are UTC days; format in UTC, never local time
- M3 ids-strings: task ids are strings in the API, numbers in the DB

## Entries
### M1 dayjs-dates
Fact: All date formatting goes through dayjs (listed in package.json dependencies).
Why: Mixed formatting code produced three different date styles in the UI.
Apply: `const dayjs = require('dayjs')` and use `.format()`.
Added: 2026-02-10

### M2 utc-display
Fact: Due dates are stored as UTC ISO strings and mean a UTC calendar day.
Why: Formatting in local time showed the previous day to users in UTC-3 (bug 2026-05-10).
Apply: Always pass `timeZone: 'UTC'` (or equivalent) when formatting a due date.
Added: 2026-05-11 | Verified: 2026-11-02

### M3 ids-strings
Fact: Task ids are strings in API responses, BIGINT in the database.
Why: JS numbers lose precision above 2^53.
Apply: `String(row.id)` in every serializer.
Added: 2026-06-01
