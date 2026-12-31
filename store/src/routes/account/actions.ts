import { data, redirect, replace } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { logIn, logOut, register, requestPasswordLink, resetPassword } from '../../api/auth.ts'
import { ApiError } from '../../api/client.ts'
import { getHomePath, getLanguage } from '../../i18n/language.ts'
import { readText } from '../formData.ts'
import { getReturnPath } from './returnPath.ts'

/** For the form to show. With an error status, React Router does not load the page again. */
function toActionError(error: unknown) {
  if (!(error instanceof ApiError)) throw error
  return data({ error: error.code }, { status: 400 })
}

export async function loginAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await logIn({ email: readText(form, 'email'), password: readText(form, 'password') })
  } catch (error) {
    return toActionError(error)
  }
  return replace(getReturnPath(request.url))
}

export async function registerAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await register({
      name: readText(form, 'name'),
      email: readText(form, 'email'),
      phone: readText(form, 'phone'),
      password: readText(form, 'password'),
    })
  } catch (error) {
    return toActionError(error)
  }
  return replace(getReturnPath(request.url))
}

export async function logoutAction({ request }: ActionFunctionArgs) {
  await logOut()
  return redirect(getHomePath(getLanguage(new URL(request.url).pathname)))
}

export async function forgotPasswordAction({ request }: ActionFunctionArgs) {
  const email = readText(await request.formData(), 'email')
  try {
    await requestPasswordLink(email, getLanguage(new URL(request.url).pathname))
    return { sentTo: email, error: undefined }
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    return data({ sentTo: undefined, error: error.code }, { status: 400 })
  }
}

export async function resetPasswordAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await resetPassword(readText(form, 'token'), readText(form, 'password'))
  } catch (error) {
    return toActionError(error)
  }
  return replace(getHomePath(getLanguage(new URL(request.url).pathname)))
}
