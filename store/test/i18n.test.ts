import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatPrice } from '../src/i18n/format.ts'
import { getLanguage, getOtherLanguagePath } from '../src/i18n/language.ts'

test('only addresses under /en are English', () => {
  for (const path of ['/en', '/en/', '/EN', '/en/anything']) assert.equal(getLanguage(path), 'en', path)
  for (const path of ['/', '/english', '/anything/en', '/enter']) assert.equal(getLanguage(path), 'ar', path)
})

test('switching the language keeps the page, and switching back returns to it', () => {
  for (const [arabic, english] of [['/', '/en'], ['/anything', '/en/anything']] as const) {
    assert.equal(getOtherLanguagePath(arabic), english)
    assert.equal(getOtherLanguagePath(english), arabic)
  }
})

test('switching the language never leads to another site', () => {
  for (const path of ['/en//example.com', '/en///example.com', '/en/\\example.com']) {
    assert.equal(getOtherLanguagePath(path), '/example.com', path)
  }
})

test('shows prices in pounds, with piasters only when there are some', () => {
  // The spaces and direction marks around the currency depend on the version of the language data
  const visible = (text: string) => text.replace(/[\s\p{Cf}]/gu, '')
  assert.equal(visible(formatPrice(40000, 'en')), 'EGP400')
  assert.equal(visible(formatPrice(39950, 'en')), 'EGP399.50')
  assert.equal(visible(formatPrice(250000, 'en')), 'EGP2,500')
  assert.equal(visible(formatPrice(39950, 'ar')), '٣٩٩٫٥٠ج.م.')
})
