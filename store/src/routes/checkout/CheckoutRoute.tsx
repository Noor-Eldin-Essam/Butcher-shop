import { useActionData, useLoaderData, useNavigation } from 'react-router'
import { Notice } from '../../components/Notice.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { getProductNames } from '../../i18n/names.ts'
import type { checkoutAction } from './action.ts'
import { CheckoutForm } from './CheckoutForm.tsx'
import type { checkoutLoader } from './loader.ts'
import { OrderSummary } from './OrderSummary.tsx'

export function CheckoutRoute() {
  const { user, catalog, lines, hasDropped, itemsTotal, deliveryFee, savedAddresses, paymentMethods, draft } =
    useLoaderData<typeof checkoutLoader>()
  const result = useActionData<typeof checkoutAction>()
  const isSubmitting = useNavigation().formMethod !== undefined
  const { language, texts } = useLanguage()
  const nameOf = (product: (typeof lines)[number]['product']) => getProductNames(catalog, product, language).full
  // The page has loaded again since the refusal, so a product that is sold out by now is not in the lines any more
  const namedLines = lines.map(({ product, ...line }) => ({ ...line, id: product.id, name: nameOf(product) }))
  const errorProducts = namedLines.filter(({ id }) => result?.productIds.includes(id)).map(({ name }) => name)
  const isSoldOut = result?.error === 'insufficient_stock' && errorProducts.length === 0
  const error = isSoldOut ? 'product_unavailable' : result?.error

  return (
    <>
      <h1>{texts.checkoutTitle}</h1>
      {hasDropped && !result && (
        <Notice>
          <p>{texts.droppedFromCart}</p>
        </Notice>
      )}
      <CheckoutForm
        user={user}
        draft={draft}
        savedAddresses={savedAddresses}
        paymentMethods={paymentMethods}
        error={isSubmitting ? undefined : error}
        errorProducts={errorProducts}
        isSubmitting={isSubmitting}
        summary={<OrderSummary lines={namedLines} itemsTotal={itemsTotal} deliveryFee={deliveryFee} />}
      />
    </>
  )
}
