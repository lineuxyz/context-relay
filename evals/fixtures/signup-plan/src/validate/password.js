'use strict';
// Returns null when valid, otherwise an error message.
function validatePassword(pw) {
  if (typeof pw !== 'string' || pw.length < 8) return 'password must be at least 8 characters';
  if (!/\d/.test(pw)) return 'password must contain a digit';
  return null;
}
module.exports = { validatePassword };
