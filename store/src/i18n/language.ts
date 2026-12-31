export type Language = 'ar' | 'en'

const ENGLISH_PATH = /^\/en(?=\/|$)/i

/** The address decides the language: English under /en, Arabic everywhere else. */
export const getLanguage = (pathname: string): Language => (ENGLISH_PATH.test(pathname) ? 'en' : 'ar')

/** The address of the same page in the other language. */
export function getOtherLanguagePath(pathname: string): string {
  if (getLanguage(pathname) === 'ar') return pathname === '/' ? '/en' : `/en${pathname}`
  // One slash only: a link to //example.com leaves the store
  return pathname.replace(ENGLISH_PATH, '').replace(/^[\\/]*/, '/')
}

/** "/login" is "/en/login" in English. */
export const localizePath = (path: string, language: Language) => (language === 'en' ? `/en${path}` : path)

export const getHomePath = (language: Language) => (language === 'en' ? '/en' : '/')
