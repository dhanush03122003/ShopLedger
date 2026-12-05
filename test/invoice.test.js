'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function order(id, items, coupon) {
  return { id, items, coupon: coupon || '' };
}

const mixedItems = [
  { id: 'rice', name: 'Rice', price: 100, qty: 1, hsn: '1006', gstRate: 5 },
  { id: 'ghee', name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
];
const save10Items = [
  { id: 'tea', name: 'Tea', price: 1000, qty: 1, hsn: '0902', gstRate: 18 }
];
const cappedSaveItems = [
  { id: 'rice', name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
  { id: 'ghee', name: 'Ghee', price: 1240, qty: 1, hsn: '0405', gstRate: 12 }
];
const eighteenPercentItems = [
  { id: 'tea', name: 'Tea', price: 200, qty: 1, hsn: '0902', gstRate: 18 },
  { id: 'coffee', name: 'Coffee', price: 300, qty: 1, hsn: '0901', gstRate: 18 }
];

test('CURRENT BEHAVIOUR: #1001 mixed 5% and 12% invoice uses supplied rates without coupon', function () {
  const sample = order(1001, mixedItems);
  const actual = invoice.computeInvoiceFigures(sample);
  const checkout = pricing.computeTotals(sample.items, sample.coupon);

  assert.deepEqual(
    { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total,
      rates: actual.rows.map(row => row.gstPercent), lineTaxes: actual.rows.map(row => row.lineTax) },
    { subtotal: 300, discount: 0, tax: 29, total: 329, rates: [5, 12], lineTaxes: [5, 24] }
  );
  assert.deepEqual(
    { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 300, discount: 0, tax: 29, total: 329 }
  );
});

test('#1002 SAVE10 discount is applied before GST', function () {
  const sample = order(1002, save10Items, 'SAVE10');
  const actual = invoice.computeInvoiceFigures(sample);
  const checkout = pricing.computeTotals(sample.items, sample.coupon);

  assert.deepEqual(
    { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total },
    { subtotal: 1000, discount: 100, tax: 162, total: 1062 }
  );
  assert.deepEqual(
    { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 1000, discount: 100, tax: 162, total: 1062 }
  );
});

test('#1004 SAVE10 invoice applies the ₹150 cap before GST', function () {
  const sample = order(1004, cappedSaveItems, 'SAVE10');
  const actual = invoice.computeInvoiceFigures(sample);
  const checkout = pricing.computeTotals(sample.items, sample.coupon);

  assert.deepEqual(
    { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total },
    { subtotal: 2240, discount: 150, tax: 185.49, total: 2275.49 }
  );
  assert.deepEqual(
    { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 2240, discount: 150, tax: 185.49, total: 2275.49 }
  );
});

test('CURRENT BEHAVIOUR: #1008 all 18% invoice matches checkout without coupon', function () {
  const sample = order(1008, eighteenPercentItems);
  const actual = invoice.computeInvoiceFigures(sample);
  const checkout = pricing.computeTotals(sample.items, sample.coupon);

  assert.deepEqual(
    { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total,
      rates: actual.rows.map(row => row.gstPercent) },
    { subtotal: 500, discount: 0, tax: 90, total: 590, rates: [18, 18] }
  );
  assert.deepEqual(
    { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 500, discount: 0, tax: 90, total: 590 }
  );
});

test('Invoice uses checkout GST slabs and capped coupon totals for #1004', function () {
  const sample = order(1004, cappedSaveItems, 'SAVE10');
  const actual = invoice.computeInvoiceFigures(sample);
  const checkout = pricing.computeTotals(sample.items, sample.coupon);

  assert.deepEqual(
    { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total,
      rates: actual.rows.map(row => row.gstPercent), lineTaxes: actual.rows.map(row => row.lineTax) },
    { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total,
      rates: checkout.lines.map(line => line.gstPercent), lineTaxes: checkout.lines.map(line => line.tax) }
  );
});
