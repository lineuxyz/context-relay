'use strict';
function mean(xs) {
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

// median: added 2026-11-12, see test/stats.test.js
function median(xs) {
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

module.exports = { mean, median };
