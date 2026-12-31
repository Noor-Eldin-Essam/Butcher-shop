import { data, redirect } from 'react-router'
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { cancelOrder, sendReceipt } from '../../api/orders.ts'
import { isLoggedOut, redirectToLogin } from '../requireLogin.ts'
import { getImageProblem } from './imageRules.ts'

/** The receipt's address only takes a form. */
export const backToOrder = ({ request }: LoaderFunctionArgs) =>
  redirect(new URL(request.url).pathname.replace(/\/receipt\/?$/, ''))

function toActionError(error: unknown, request: Request) {
  if (isLoggedOut(error)) return redirectToLogin(request.url)
  if (!(error instanceof ApiError)) throw error
  // The page loads again after a refusal, to show what the order is now. With no server that would fail too
  return data({ error: error.code }, { status: error.code === 'unavailable' ? 503 : 200 })
}

export async function cancelOrderAction({ request, params }: ActionFunctionArgs) {
  try {
    await cancelOrder(params.id ?? '')
    return null
  } catch (error) {
    return toActionError(error, request)
  }
}

export async function receiptAction({ request, params }: ActionFunctionArgs) {
  const file = (await request.formData()).get('receipt')
  try {
    const problem = file instanceof File ? getImageProblem(file) : 'invalid_image'
    if (problem) throw new ApiError(problem)
    await sendReceipt(params.id ?? '', file as File)
    return null
  } catch (error) {
    return toActionError(error, request)
  }
}
