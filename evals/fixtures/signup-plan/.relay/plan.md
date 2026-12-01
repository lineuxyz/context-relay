# Plan: signup input validation
Updated: 2026-11-29

## Goal
POST /signup rejects bad input with a clear list of errors. Done when: `npm test` passes, including handler tests.

## Constraints
- No new dependencies (user).

## Steps
- [x] S1 validateEmail in src/validate/email.js
- [x] S2 validatePassword in src/validate/password.js
- [x] S3 validateUsername in src/validate/username.js
- [ ] S4 wire the validators into handleSignup in src/signup.js
- [ ] S5 handler tests in test/signup.test.js

## Next
S4: in src/signup.js, run all three validators on body.email, body.password, body.username. If any returns a message, return { status: 400, errors: [all messages] }. Otherwise keep returning { status: 201, user: { email, username } }.

## Decisions
- 2026-11-28 Validators return null or a message, never throw, so the handler can collect every error at once (agent).
