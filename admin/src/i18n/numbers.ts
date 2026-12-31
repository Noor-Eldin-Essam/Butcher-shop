const LOCALE = 'ar-EG'

const wholePounds = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 })
const exactPounds = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'EGP', minimumFractionDigits: 2 })
const kilos = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 3 })
const wholeNumbers = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0, useGrouping: false })
const signedKilos = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 3, signDisplay: 'always' })
const percent = new Intl.NumberFormat(LOCALE, { style: 'percent' })
const date = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium' })
const dateTime = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short' })

export const formatPrice = (piasters: number) =>
  (piasters % 100 === 0 ? wholePounds : exactPounds).format(piasters / 100)
export const formatWeight = (grams: number) => `${kilos.format(grams / 1000)} كيلو`
export const formatWeightChange = (grams: number) => `${signedKilos.format(grams / 1000)} كيلو`
export const formatCount = (count: number) => wholeNumbers.format(count)
export const formatPercent = (fraction: number) => percent.format(fraction)
export const formatDate = (isoDate: string) => date.format(new Date(isoDate))
export const formatDateTime = (isoDate: string) => dateTime.format(new Date(isoDate))

/**
 * Reads what was typed as a whole number of the smallest unit: "399.5" with 2 decimals is 39950.
 * Works on the text, because 1.005 * 1000 is not 1005. Accepts Arabic digits. Null when it is not such a number.
 */
export function parseUnits(typed: string, decimals: number): number | null {
  const text = typed
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace('٫', '.')
  const match = /^(\d{1,7})(?:\.(\d+))?$/.exec(text)
  const [, whole = '', fraction = ''] = match ?? []
  if (!match || fraction.length > decimals) return null
  return Number(whole + fraction.padEnd(decimals, '0'))
}

/** A price as it is typed in a field: 39950 is "399.50", 40000 is "400". */
export const toPriceInput = (piasters: number) =>
  piasters % 100 === 0 ? String(piasters / 100) : (piasters / 100).toFixed(2)

/** A weight as it is typed in a field: 1250 is "1.25". */
export const toWeightInput = (grams: number) => String(grams / 1000)
