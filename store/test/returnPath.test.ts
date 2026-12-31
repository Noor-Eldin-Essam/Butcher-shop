import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getReturnPath } from '../src/routes/account/returnPath.ts'

const returnPathFor = (from: string) =>
  getReturnPath(`https://store.example.com/login?${new URLSearchParams({ from }).toString()}`)

test('returns to the page the user asked for', () => {
  assert.equal(returnPathFor('/?category=angus'), '/?category=angus')
  assert.equal(returnPathFor('/en/orders/5'), '/en/orders/5')
  assert.equal(returnPathFor('/loginhistory'), '/loginhistory')
  assert.equal(getReturnPath('https://store.example.com/login'), '/')
  assert.equal(getReturnPath('https://store.example.com/en/register'), '/en')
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
    'https://store.example.com//evil.com/x',
    'https://store.example.com.evil.com/',
    'http://store.example.com/x',
    'javascript:alert(1)',
    'http://',
  ]
  for (const address of addresses) assert.equal(returnPathFor(address), '/', address)
})

test('does not return to the login, register or logout page', () => {
  for (const path of ['/login', '/login/', '/Login', '/login?from=/x', '/en/login', '/register', '/en/logout', '/forgot-password', '/en/reset-password']) assert.equal(returnPathFor(path), '/', path)
})
