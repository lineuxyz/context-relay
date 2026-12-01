'use strict';

function cToF(c) {
  return Math.round((c * 9 / 5 + 32) * 10) / 10;
}

function kmhToMs(kmh) {
  return Math.round((kmh / 3.6) * 10) / 10;
}

module.exports = { cToF, kmhToMs };
