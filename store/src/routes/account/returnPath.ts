import { getHomePath, getLanguage } from '../../i18n/language.ts'

/** Login, register and logout, in both languages. */
export const isAccountPath = (pathname: string) => /^(\/en)?\/(login|register|logout)\/?$/i.test(pathname)

/** The page the visitor was on before login. Anything that is not a page of the store becomes the home page. */
export function getReturnPath(requestUrl: string): string {
  const { origin, pathname: requestPath, searchParams } = new URL(requestUrl)
  const home = getHomePath(getLanguage(requestPath))
  const from = searchParams.get('from') ?? home
  if (!URL.canParse(from, origin)) return home

  const { origin: targetOrigin, pathname, search } = new URL(from, origin)
  // "/.//evil.com" is on our origin, but its cleaned path "//evil.com" is the address of another site
  const isOtherSite = targetOrigin !== origin || pathname.startsWith('//')
  return isOtherSite || isAccountPath(pathname) ? home : pathname + search
}
