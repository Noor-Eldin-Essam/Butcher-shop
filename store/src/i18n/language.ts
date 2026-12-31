export type Language = 'ar' | 'en'

const ENGLISH_PATH = /^\/en(?=\/|$)/i

/** The address decides the language: English under /en, Arabic everywhere else. */
export const getLanguage = (pathname: string): Language => (ENGLISH_PATH.test(pathname) ? 'en' : 'ar')

/** The address of the same page in the other language. */
export function getOtherLanguagePath(pathname: string): string {
  if (getLanguage(pathname) === 'ar') return pathname === '/' ? '/en' : `/en${pathname}`
  return pathname.replace(ENGLISH_PATH, '') || '/'
}

export const getHomePath = (language: Language) => (language === 'en' ? '/en' : '/')
