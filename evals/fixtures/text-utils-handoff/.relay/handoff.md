# Handoff: text utils (slugify, truncate, titleCase)
Written: 2026-11-30 | Branch: main | Status: in progress

## Goal
Add three helpers to this package, one file each under src/, each with a test under test/. Done when `npm test` passes with tests for all three.

## State
- Done: src/slugify.js (evidence: `npm test` 1/1 pass).
- In progress: none.
- Broken: none.

## Decisions
- No dependencies; plain Node only (user).
- One function per file, CommonJS exports (agent).

## Tried and failed
- slugify with `/\W/` stripped accented letters entirely -> fixed with normalize('NFD') plus removing combining marks. Do not go back to \W.

## Next steps
1. Create src/truncate.js exporting `truncate(str, max)`. If `str.length <= max` return it unchanged. Otherwise cut at a word boundary so that the result, including a trailing '…' (one character), is at most `max` characters; trim trailing spaces before adding the ellipsis. Example: truncate('hello brave new world', 12) === 'hello brave…'. Add test/truncate.test.js.
2. Create src/titleCase.js exporting `titleCase(str)`: capitalize each word except a, an, the, of, and, or, in, on (unless first). Example: titleCase('the lord of the rings') === 'The Lord of the Rings'. Add test/titleCase.test.js.
3. Run `npm test`.

## Files
- `src/slugify.js` - done, leave as is.

## Open questions
- none
