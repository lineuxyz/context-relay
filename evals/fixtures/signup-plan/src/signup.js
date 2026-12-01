'use strict';
// Signup handler. Input: { email, password, username }.
function handleSignup(body) {
  return { status: 201, user: { email: body.email, username: body.username } };
}
module.exports = { handleSignup };
