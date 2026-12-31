import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Order } from '../src/api/orders.ts'
import { getTransferStage } from '../src/routes/order/progress.ts'
import { readPage } from '../src/routes/orders/page.ts'

const item = { id: 1, categoryNameAr: '', categoryNameEn: '', variantNameAr: '', variantNameEn: '', pricePerKg: 40000, requestedGrams: 1250, lineTotal: 50000 }
const unweighed = [{ ...item, actualGrams: null }]
const weighed = [{ ...item, actualGrams: 1300 }]
const PAID = '2026-12-31T10:00:00Z'

test('the transfer is asked for only once every item is weighed', () => {
  const order: Pick<Order, 'status' | 'paymentMethod' | 'paidAt' | 'items'> = {
    status: 'preparing',
    paymentMethod: 'transfer',
    paidAt: null,
    items: unweighed,
  }
  assert.equal(getTransferStage(order), 'later')
  assert.equal(getTransferStage({ ...order, items: [...weighed, ...unweighed] }), 'later')
  assert.equal(getTransferStage({ ...order, items: weighed }), 'now')
  assert.equal(getTransferStage({ ...order, items: weighed, status: 'delivered' }), 'now')
  assert.equal(getTransferStage({ ...order, items: weighed, paidAt: PAID }), 'paid')
  assert.equal(getTransferStage({ ...order, items: weighed, paidAt: PAID, status: 'cancelled' }), 'refund')
  assert.equal(getTransferStage({ ...order, items: weighed, status: 'cancelled' }), null)
  assert.equal(getTransferStage({ ...order, paymentMethod: 'cash', items: weighed }), null)
})

test('a page that is not a page is the first one', () => {
  assert.equal(readPage(new URLSearchParams('page=3')), 3)
  for (const wrong of ['', 'page=0', 'page=-1', 'page=1.5', 'page=x']) assert.equal(readPage(new URLSearchParams(wrong)), 1, wrong)
})
