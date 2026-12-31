import { replace } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { logIn } from '../../api/auth.ts'
import { ApiError } from '../../api/client.ts'

const readText = (form: FormData, name: string) => {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}

/** Where the user was going before login. Anything outside this app is ignored. */
function getReturnPath(requestUrl: string): string {
  const { origin, searchParams } = new URL(requestUrl)
  const from = searchParams.get('from') ?? '/'
  if (!URL.canParse(from, origin)) return '/'
  const target = new URL(from, origin)
  return target.origin === origin ? target.pathname + target.search : '/'
}

export async function loginAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await logIn({ email: readText(form, 'email'), password: readText(form, 'password') })
  } catch (error) {
    if (error instanceof ApiError) return { error: error.code }
    throw error
  }
  return replace(getReturnPath(request.url))
}
