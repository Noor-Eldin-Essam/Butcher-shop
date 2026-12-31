import { redirect } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { blockCustomer, resetCustomerPassword } from '../../api/customers.ts'
import { toActionError } from '../actionError.ts'
import { readText } from '../formData.ts'

export async function resetPasswordAction({ params }: ActionFunctionArgs) {
  try {
    return { password: await resetCustomerPassword(Number(params.id)) }
  } catch (error) {
    return toActionError(error)
  }
}

/** The form says which of the two, so a page that is out of date cannot turn a block into the opposite. */
export async function blockAction({ request, params }: ActionFunctionArgs) {
  const change = readText(await request.formData(), 'change') === 'unblock' ? 'unblock' : 'block'
  try {
    await blockCustomer(Number(params.id), change)
    return redirect(`/customers${new URL(request.url).search}`)
  } catch (error) {
    return toActionError(error)
  }
}
