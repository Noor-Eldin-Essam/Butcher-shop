import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getAngle, getDialKilos } from '../src/components/scale.ts'

test('the scale changes to a dial that the weight fits on', () => {
  assert.deepEqual([0, 1.25, 4, 4.25, 20, 41, 400, 401].map(getDialKilos), [4, 4, 4, 8, 20, 100, 400, 800])
})

test('the needle goes from one end of the dial to the other', () => {
  assert.deepEqual([0, 2, 4].map((kilos) => getAngle(kilos, 4)), [-120, 0, 120])
})
