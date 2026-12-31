/** The page the user was going to before login. Anything that is not a page of this app becomes the home page. */
export function getReturnPath(requestUrl: string): string {
  const { origin, searchParams } = new URL(requestUrl)
  const from = searchParams.get('from') ?? '/'
  if (!URL.canParse(from, origin)) return '/'

  const { origin: targetOrigin, pathname, search } = new URL(from, origin)
  // "/.//evil.com" is on our origin, but its cleaned path "//evil.com" is the address of another site
  const isOtherSite = targetOrigin !== origin || pathname.startsWith('//')
  const isLogin = /^\/login\/?$/i.test(pathname)
  return isOtherSite || isLogin ? '/' : pathname + search
}
