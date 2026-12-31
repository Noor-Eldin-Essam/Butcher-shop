import { replace } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { logIn } from '../../api/auth.ts'
import { ApiError } from '../../api/client.ts'
import { getReturnPath } from './returnPath.ts'

const readText = (form: FormData, name: string) => {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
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
