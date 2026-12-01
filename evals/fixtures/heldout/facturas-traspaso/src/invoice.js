'use strict';

// nextInvoiceNumber(last) -> el siguiente número correlativo, con prefijo de serie.
function nextInvoiceNumber(last, serie = 'F001') {
  const n = last ? Number(String(last).split('-')[1]) + 1 : 1;
  return `${serie}-${String(n).padStart(8, '0')}`;
}

module.exports = { nextInvoiceNumber };
