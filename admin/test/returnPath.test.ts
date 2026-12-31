import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getReturnPath } from '../src/routes/login/returnPath.ts'

const returnPathFor = (from: string) =>
  getReturnPath(`https://admin.example.com/login?${new URLSearchParams({ from }).toString()}`)

test('returns to the page the user asked for', () => {
  assert.equal(returnPathFor('/products/5?tab=price'), '/products/5?tab=price')
  assert.equal(returnPathFor('/loginhistory'), '/loginhistory')
  assert.equal(getReturnPath('https://admin.example.com/login'), '/')
})

test('never leaves the app', () => {
  const addresses = [
    'https://evil.com/x',
    '//evil.com/x',
    '/\\evil.com/x',
    '/\t/evil.com/x',
    '/.//evil.com/x',
    '/x/..//evil.com/x',
    '/./\\evil.com/x',
    'https://admin.example.com//evil.com/x',
    'https://admin.example.com.evil.com/',
    'http://admin.example.com/x',
    'javascript:alert(1)',
    'http://',
  ]
  for (const address of addresses) assert.equal(returnPathFor(address), '/', address)
})

test('does not return to the login page', () => {
  for (const path of ['/login', '/login/', '/Login', '/login?from=/x']) assert.equal(returnPathFor(path), '/', path)
})
