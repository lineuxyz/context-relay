'use strict';
function kebab(s) {
  return String(s).trim().replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[\s_]+/g, '-').toLowerCase();
}
module.exports = { kebab };
