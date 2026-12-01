'use strict';
function sum(xs) {
  let tmp = 0;
  for (const x of xs) tmp += x;
  return tmp;
}
module.exports = { sum };
