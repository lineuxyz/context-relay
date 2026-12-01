'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { subtotalCents } = require('../src/order.js');

test('subtotal', () => assert.equal(subtotalCents([{ priceCents: 250, qty: 2 }]), 500));
