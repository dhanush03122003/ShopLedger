'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const ledger = require('../lib/ledger');

test('order history sorts dates chronologically and filters HTML date ranges inclusively', function () {
  const db = {
    orders: [
      { id: 1001, date: '28/12/2021' },
      { id: 1004, date: '30/01/2022' },
      { id: 1007, date: '04/03/2022' },
      { id: 1008, date: '15/03/2022' }
    ]
  };

  assert.deepEqual(orders.list(db).map(function (order) { return order.id; }), [1008, 1007, 1004, 1001]);
  assert.deepEqual(
    orders.list(db, { from: '2022-03-04', to: '2022-03-15' }).map(function (order) { return order.id; }),
    [1008, 1007]
  );
});

test('recording a string settlement amount updates numeric totals', function () {
  const db = {
    customers: [{
      id: 1,
      name: 'Meera Joshi',
      openingBalance: 450,
      totalBilled: 1982.01,
      totalSettled: 1200
    }],
    nextSettlementId: 501
  };

  const result = ledger.recordSettlement(db, 1, '500', 'cash', 'Payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

