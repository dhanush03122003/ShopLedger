'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const inventory = require('../lib/inventory');

test('inventory allows selling the last sellable unit but still rejects overselling', function () {
  const products = [
    { id: 6, name: 'A2 Gir Cow Ghee 500ml', stock: 1, reserved: 0 },
    { id: 11, name: 'Byadgi Kashmiri Chilli Powder 500g', stock: 4, reserved: 3 }
  ];

  assert.equal(inventory.check(products, [{ id: 6, qty: 1 }]).ok, true);
  assert.equal(inventory.check(products, [{ id: 11, qty: 1 }]).ok, true);
  assert.equal(inventory.check(products, [{ id: 11, qty: 2 }]).ok, false);
});

test('cancelling an order restores physical stock using line item ids', function () {
  const db = {
    products: [{ id: 6, stock: 1 }, { id: 4, stock: 3 }],
    orders: [{ id: 1007, status: 'pending', items: [{ id: 6, qty: 2 }, { id: 4, qty: 2 }] }]
  };

  const result = orders.cancel(db, 1007, 'Cancelled by customer');

  assert.equal(result.ok, true);
  assert.equal(db.orders[0].status, 'cancelled');
  assert.deepEqual(db.products.map(function (product) { return product.stock; }), [3, 5]);
  assert.equal(orders.cancel(db, 1007).ok, false);
  assert.deepEqual(db.products.map(function (product) { return product.stock; }), [3, 5]);
});
