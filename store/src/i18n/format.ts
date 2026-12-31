import type { Language } from './language.ts'

// Egypt's formats in both languages, so English also reads EGP
const LOCALES: Record<Language, string> = { ar: 'ar-EG', en: 'en-EG' }

/** 40000 piasters is 400 pounds. Piasters are shown only when there are some. */
export function formatPrice(piasters: number, language: Language): string {
  const decimals = piasters % 100 === 0 ? 0 : 2
  return new Intl.NumberFormat(LOCALES[language], {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(piasters / 100)
}

export const formatCount = (count: number, language: Language) => new Intl.NumberFormat(LOCALES[language]).format(count)

const KILO: Record<Language, string> = { ar: 'كيلو', en: 'kg' }

/** 1250 grams is 1.25 kilos. */
export const formatWeight = (grams: number, language: Language) =>
  `${new Intl.NumberFormat(LOCALES[language], { maximumFractionDigits: 3 }).format(grams / 1000)} ${KILO[language]}`

/** In the shop's time, wherever the customer is. */
export const formatDateTime = (date: string, language: Language) =>
  new Intl.DateTimeFormat(LOCALES[language], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' }).format(
    new Date(date),
  )
