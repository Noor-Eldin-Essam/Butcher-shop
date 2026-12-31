/** Persian keyboards have their own digits, and some Arabic ones use them. */
const ARABIC_DIGITS = /[٠-٩۰-۹]/g

/** Digits as they are stored, whichever keyboard typed them. */
export const toEnglishDigits = (value: string) =>
  value.replace(ARABIC_DIGITS, (digit) => String((digit.codePointAt(0) ?? 0) & 0xf))

const toDigits = (value: string) =>
  toEnglishDigits(value)
    .replace(/[\s()\-.\p{Cf}]/gu, '')
    .replace(/^(?:\+|00)20(?=[1-9])/, '0')

/** An Egyptian mobile number as 01 and nine more digits, or null when it is not one. Accepts +20 and separators. */
export function normalizePhone(value: string): string | null {
  const digits = toDigits(value)
  return /^01\d{9}$/.test(digits) ? digits : null
}

/** The shop may also have a landline, such as 0223456789, or a short number, such as 19123. */
export function normalizeShopPhone(value: string): string | null {
  const digits = toDigits(value)
  return normalizePhone(value) ?? (/^(?:0[2-9]\d{7,8}|1\d{4})$/.test(digits) ? digits : null)
}
