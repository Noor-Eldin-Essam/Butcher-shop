import { useLocation } from 'react-router'
import { ar } from '../i18n/ar.ts'
import type { Texts } from '../i18n/ar.ts'
import { en } from '../i18n/en.ts'
import { getLanguage } from '../i18n/language.ts'
import type { Language } from '../i18n/language.ts'

const texts: Record<Language, Texts> = { ar, en }

/** The language of the page in the address, and its texts. */
export function useLanguage() {
  const language = getLanguage(useLocation().pathname)
  return { language, texts: texts[language] }
}
