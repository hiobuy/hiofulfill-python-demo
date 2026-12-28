const assert = require('node:assert/strict');
const mock = require('../public/mock.js');
const sample = require('../public/requests.json');
for (const kind of ['standard', 'manual', 'erp']) {
  const state = {balance:1000000, orders:[]};
  const call = (op,data) => mock(state,op,data,'key',sample);
  const input = structuredClone(sample[kind]);
  const created = call('create',input);
  assert.equal(created.status,201);
  assert.equal(call('create',input).body.idempotentHit,true);
  assert.equal(call('create',{...input,remark:'changed'}).status,409);
  const order_id = created.body.order_id;
  const pay_amount = created.body.total.payment.amount;
  assert.equal(call('pay',{order_id,pay_amount:1}).status,409);
  state.balance=0;
  assert.equal(call('pay',{order_id,pay_amount}).status,402);
  state.balance=1000000;
  for (let i=0;i<2;i++) assert.equal(call('pay',{order_id,pay_amount}).status,200);
  assert.equal(state.balance,1000000-pay_amount);
  assert.equal(call('list',{}).body.items.length,1);
  assert.equal(call('get',{orderRef:order_id}).body.order.status,'pending_purchase');
  for(let i=0;i<2;i++) assert.equal(call('cancel',{order_id}).body.pending,false);
  assert.equal(state.balance,1000000);
  assert.equal(call('detail',{order_id}).body.order.refund_status,'refunded');
  assert.equal(call('pay',{order_id,pay_amount}).status,409);
}
console.log('Mock order tests passed');
