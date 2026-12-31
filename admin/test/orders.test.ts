import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hasNewReceipt, isWaitingForTransfer, needsRefund } from '../src/routes/order/payment.ts'
import { getOrdersPath, readOrderView } from '../src/routes/orders/orderView.ts'

test('the address decides which orders are shown, and a wrong one shows the new ones', () => {
  const read = (search: string) => readOrderView(new URLSearchParams(search))
  assert.deepEqual(read(''), { group: 'new', page: 1 })
  assert.deepEqual(read('group=active&page=3'), { group: 'active', page: 3 })
  for (const wrong of ['group=x', 'page=0', 'page=-1', 'page=1.5', 'page=x', 'page=99999']) {
    assert.deepEqual(read(wrong), { group: 'new', page: 1 }, wrong)
  }
  assert.deepEqual(read(getOrdersPath('cancelled', 2).split('?')[1] ?? ''), { group: 'cancelled', page: 2 })
})

test('a transfer is waited for until it is paid or the order is cancelled, and then it is given back', () => {
  const paid = '2026-12-31T10:00:00Z'
  const order = { status: 'preparing', paymentMethod: 'instapay', paidAt: null, receiptAt: null } as const
  assert.equal(isWaitingForTransfer(order), true)
  assert.equal(isWaitingForTransfer({ ...order, status: 'delivered' }), true)
  assert.equal(isWaitingForTransfer({ ...order, paidAt: paid }), false)
  assert.equal(isWaitingForTransfer({ ...order, status: 'cancelled' }), false)
  assert.equal(isWaitingForTransfer({ ...order, paymentMethod: 'cash' }), false)
  assert.equal(needsRefund({ ...order, status: 'cancelled', paidAt: paid }), true)
  assert.equal(needsRefund({ ...order, status: 'cancelled' }), false)
  assert.equal(hasNewReceipt(order), false)
  assert.equal(hasNewReceipt({ ...order, receiptAt: paid }), true)
  assert.equal(hasNewReceipt({ ...order, receiptAt: paid, paidAt: paid }), false)
})
