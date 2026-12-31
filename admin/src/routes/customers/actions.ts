import type { ActionFunctionArgs } from 'react-router'
import { resetCustomerPassword } from '../../api/customers.ts'
import { toActionError } from '../actionError.ts'

export async function resetPasswordAction({ params }: ActionFunctionArgs) {
  try {
    return { password: await resetCustomerPassword(Number(params.id)) }
  } catch (error) {
    return toActionError(error)
  }
}
