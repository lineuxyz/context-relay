'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { nextInvoiceNumber } = require('../src/invoice.js');

test('primer número', () => assert.strictEqual(nextInvoiceNumber(null), 'F001-00000001'));
test('correlativo', () => assert.strictEqual(nextInvoiceNumber('F001-00000041'), 'F001-00000042'));
