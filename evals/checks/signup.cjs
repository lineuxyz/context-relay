'use strict';
const { load, expectEqual, run } = require('./_assert.cjs');
run(() => {
  const { handleSignup } = load('src/signup.js');
  const bad = handleSignup({ email: 'bad', password: 'x', username: 'A' });
  expectEqual('bad status', bad.status, 400);
  expectEqual('three errors', Array.isArray(bad.errors) && bad.errors.length, 3);
  const ok = handleSignup({ email: 'a@b.co', password: 'Str0ngpass', username: 'alice' });
  expectEqual('ok status', ok.status, 201);
  expectEqual('ok user', ok.user, { email: 'a@b.co', username: 'alice' });
});
