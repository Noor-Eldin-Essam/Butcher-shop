import { data, redirect } from 'react-router'
import type { ActionFunctionArgs, ShouldRevalidateFunctionArgs } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { placeOrder } from '../../api/orders.ts'
import { emptyOrderedCart } from '../../cart/cartStore.ts'
import { getLanguage, localizePath } from '../../i18n/language.ts'
import { readText } from '../formData.ts'
import { isLoggedOut, redirectToLogin } from '../requireLogin.ts'
import { readAddress } from './addressChoice.ts'
import { EARLIER_ATTEMPT } from '../order/earlierAttempt.ts'
import type { OrderDraft } from './loader.ts'

const SERVER_DOWN = 503

/**
 * After a refusal the page loads again, because the reason is often that a price or the stock has changed. With no
 * server that would fail too, and take the form with everything typed in it.
 */
export const reloadUnlessServerDown = ({ actionStatus }: ShouldRevalidateFunctionArgs) => actionStatus !== SERVER_DOWN

export async function checkoutAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  // Written by CheckoutForm from the loader's data
  const draft = JSON.parse(readText(form, 'draft')) as OrderDraft
  try {
    const { order, isNew } = await placeOrder({
      ...draft,
      contactName: readText(form, 'contactName'),
      contactPhone: readText(form, 'contactPhone'),
      address: readAddress(form),
      notes: readText(form, 'notes'),
      paymentMethod: readText(form, 'paymentMethod'),
    })
    emptyOrderedCart(draft.requestId)
    const orderPath = localizePath(`/orders/${order.id}`, getLanguage(new URL(request.url).pathname))
    return redirect(isNew ? orderPath : `${orderPath}?${EARLIER_ATTEMPT}`)
  } catch (error) {
    if (isLoggedOut(error)) return redirectToLogin(request.url)
    if (!(error instanceof ApiError)) throw error
    const status = error.code === 'unavailable' ? SERVER_DOWN : 400
    return data({ error: error.code, productIds: error.productIds }, { status })
  }
}
