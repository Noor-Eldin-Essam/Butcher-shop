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
