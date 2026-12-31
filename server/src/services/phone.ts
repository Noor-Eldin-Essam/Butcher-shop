/** Persian keyboards have their own digits, and some Arabic ones use them. */
const ARABIC_DIGITS = /[٠-٩۰-۹]/g

/** Digits as they are stored, whichever keyboard typed them. */
export const toEnglishDigits = (value: string) =>
  value.replace(ARABIC_DIGITS, (digit) => String((digit.codePointAt(0) ?? 0) & 0xf))

/** An Egyptian mobile number as 01 and nine more digits, or null when it is not one. Accepts +20 and separators. */
export function normalizePhone(value: string): string | null {
  const digits = toEnglishDigits(value)
    .replace(/[\s()\-.\p{Cf}]/gu, '')
    .replace(/^(?:\+|00)20(?=1)/, '0')
  return /^01\d{9}$/.test(digits) ? digits : null
}
