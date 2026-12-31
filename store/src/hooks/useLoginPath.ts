import { useLocation } from 'react-router'
import { getHomePath, localizePath } from '../i18n/language.ts'
import { isAccountPath } from '../routes/account/returnPath.ts'
import { useLanguage } from './useLanguage.ts'

/** The login page, which afterwards returns to the page that is open now. */
export function useLoginPath() {
  const { pathname, search } = useLocation()
  const { language } = useLanguage()
  const loginPath = localizePath('/login', language)
  // Between login and register, the page to return to stays the same
  if (isAccountPath(pathname)) return loginPath + search
  const from = pathname + search
  return from === getHomePath(language) ? loginPath : `${loginPath}?${new URLSearchParams({ from })}`
}
