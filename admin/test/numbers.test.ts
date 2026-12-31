import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseUnits, toPriceInput } from '../src/i18n/numbers.ts'

test('reads prices as whole piasters', () => {
  const prices: [string, number][] = [
    ['400', 40000],
    ['399.5', 39950],
    ['399.50', 39950],
    [' 0.07 ', 7],
    ['٣٩٩٫٥٠', 39950],
    ['1.10', 110],
  ]
  for (const [typed, piasters] of prices) assert.equal(parseUnits(typed, 2), piasters, typed)
})

test('reads weights as whole grams', () => {
  assert.equal(parseUnits('1.005', 3), 1005)
  assert.equal(parseUnits('8.5', 3), 8500)
  assert.equal(parseUnits('0', 3), 0)
})

test('refuses what is not such a number', () => {
  for (const typed of ['', ' ', '-5', '1.234', '1.', '.5', '1,5', '1e3', 'abc', '12345678', '1.2.3']) {
    assert.equal(parseUnits(typed, 2), null, typed)
  }
})

test('a saved price goes back to the field as it was typed', () => {
  for (const typed of ['400', '399.50', '0.07']) assert.equal(toPriceInput(parseUnits(typed, 2) ?? -1), typed)
})
