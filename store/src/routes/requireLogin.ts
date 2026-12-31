import { redirect } from 'react-router'
import { ApiError } from '../api/client.ts'
import { getLanguage, localizePath } from '../i18n/language.ts'

/** To the login page, which returns to the page in this address afterwards. */
export function redirectToLogin(pageUrl: string) {
  const { pathname, search } = new URL(pageUrl)
  const from = new URLSearchParams({ from: pathname + search })
  return redirect(`${localizePath('/login', getLanguage(pathname))}?${from}`)
}

export const isLoggedOut = (error: unknown) => error instanceof ApiError && error.code === 'unauthenticated'
