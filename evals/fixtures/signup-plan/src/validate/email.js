'use strict';
// Returns null when valid, otherwise an error message.
function validateEmail(email) {
  return typeof email === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? null : 'invalid email';
}
module.exports = { validateEmail };
