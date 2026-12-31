import { redirect } from 'react-router'
import type { LoaderFunctionArgs } from 'react-router'
import { getSavedAddresses } from '../../api/addresses.ts'
import { getCurrentUser } from '../../api/auth.ts'
import { getCatalog } from '../../api/catalog.ts'
import { getSettings } from '../../api/settings.ts'
import { getCartLines, getItemsTotal } from '../../cart/cart.ts'
import { getCart } from '../../cart/cartStore.ts'
import { dropUnavailable } from '../../cart/dropUnavailable.ts'
import { getLanguage, localizePath } from '../../i18n/language.ts'
import { redirectToLogin } from '../requireLogin.ts'

/** The order as it stands now. The page shows this copy, so what is sent is exactly what the customer saw. */
export async function checkoutLoader({ request }: LoaderFunctionArgs) {
  const [user, catalog, settings] = await Promise.all([
    getCurrentUser(request.signal),
    getCatalog(request.signal),
    getSettings(request.signal),
  ])
  if (!user) throw redirectToLogin(request.url)

  const lines = getCartLines(getCart().items, catalog.products)
  const { deliveryFee } = settings
  // The cart page is the one that says why there is nothing to order
  if (lines.length === 0 || !settings.acceptingOrders || deliveryFee === null) {
    throw redirect(localizePath('/cart', getLanguage(new URL(request.url).pathname)))
  }
  const savedAddresses = await getSavedAddresses(request.signal)
  const { hasDropped } = dropUnavailable(catalog.products)
  const itemsTotal = getItemsTotal(lines)
  return {
    user,
    catalog,
    lines,
    hasDropped,
    itemsTotal,
    deliveryFee,
    savedAddresses,
    paymentMethods: settings.paymentMethods,
    draft: {
      requestId: getCart().requestId,
      items: lines.map(({ product, grams }) => ({ productId: product.id, grams })),
      expectedTotal: itemsTotal + deliveryFee,
    },
  }
}

export type OrderDraft = Awaited<ReturnType<typeof checkoutLoader>>['draft']
