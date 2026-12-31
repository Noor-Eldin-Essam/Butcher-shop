import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readAddress } from '../src/routes/checkout/addressChoice.ts'

const typed = { area: 'المعادي', street: 'شارع 9', building: '12', floor: '', apartment: '', landmark: '' }
const saved = { area: 'دجلة', street: 'شارع 200', building: '4', floor: null, apartment: null, landmark: 'جنب النادي' }

function makeForm(savedAddress?: string) {
  const form = new FormData()
  for (const [part, value] of Object.entries(typed)) form.set(part, value)
  if (savedAddress !== undefined) form.set('savedAddress', savedAddress)
  return form
}

test('the order goes to the saved address that was chosen, or to the one that was typed', () => {
  assert.deepEqual(readAddress(makeForm(JSON.stringify(saved))), saved)
  assert.deepEqual(readAddress(makeForm('new')), typed)
  assert.deepEqual(readAddress(makeForm()), typed)
})
