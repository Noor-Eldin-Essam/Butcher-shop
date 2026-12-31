import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getImageProblem } from '../src/routes/products/imageRules.ts'

const LIMIT = 8 * 1024 * 1024

test('accepts a picture up to 8 MB', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) assert.equal(getImageProblem({ type, size: LIMIT }), undefined)
  assert.equal(getImageProblem({ type: 'image/jpeg', size: LIMIT + 1 }), 'image_too_large')
})

test('refuses other kinds of files, and an empty one', () => {
  for (const type of ['image/svg+xml', 'image/gif', 'application/pdf', '']) {
    assert.equal(getImageProblem({ type, size: 10 }), 'invalid_image')
  }
  assert.equal(getImageProblem({ type: 'image/jpeg', size: 0 }), 'invalid_image')
})
