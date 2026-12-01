'use strict';

// "ABC-1234" -> { family: 'ABC', number: 1234 }
function parseSku(str) {
  const m = /^([A-Z]{3})-(\d{4})$/.exec(String(str).trim());
  if (!m) throw new Error(`SKU inválido: ${str}`);
  return { family: m[1], number: Number(m[2]) };
}

module.exports = { parseSku };
