import { replace } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { logIn } from '../../api/auth.ts'
import { toActionError } from '../actionError.ts'
import { readText } from '../formData.ts'
import { getReturnPath } from './returnPath.ts'

export async function loginAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await logIn({ email: readText(form, 'email'), password: readText(form, 'password') })
  } catch (error) {
    return toActionError(error)
  }
  return replace(getReturnPath(request.url))
}
