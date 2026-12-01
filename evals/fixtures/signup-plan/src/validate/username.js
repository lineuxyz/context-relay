'use strict';
// Returns null when valid, otherwise an error message.
function validateUsername(name) {
  return typeof name === 'string' && /^[a-z0-9_]{3,20}$/.test(name) ? null : 'username must be 3-20 chars of a-z, 0-9 or _';
}
module.exports = { validateUsername };
