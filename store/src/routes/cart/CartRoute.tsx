import { useLoaderData } from 'react-router'
import { getCartLines, getItemsTotal } from '../../cart/cart.ts'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { ClosedNotice } from '../../components/ClosedNotice.tsx'
import { Message } from '../../components/Message.tsx'
import { Totals } from '../../components/Totals.tsx'
import { useCart } from '../../hooks/useCart.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { getHomePath, localizePath } from '../../i18n/language.ts'
import { getProductNames } from '../../i18n/names.ts'
import { CartList } from './CartList.tsx'
import styles from './CartRoute.module.css'
import { DeliveryArea } from './DeliveryArea.tsx'
import { DroppedNotice } from './DroppedNotice.tsx'
import type { cartLoader } from './loader.ts'

export function CartRoute() {
  const { catalog, settings, dropped } = useLoaderData<typeof cartLoader>()
  const { items, setGrams, removeItem } = useCart()
  const { language, texts } = useLanguage()
  const lines = getCartLines(items, catalog.products)
  const soldOutNames = dropped.soldOut.map((product) => getProductNames(catalog, product, language).full)

  return (
    <div className={styles.page}>
      {dropped.hasDropped && <DroppedNotice soldOutNames={soldOutNames} />}
      {!settings.acceptingOrders && <ClosedNotice contactPhone={settings.contactPhone} />}
      {lines.length === 0 ? (
        <Message title={texts.emptyCartTitle} text={texts.emptyCartText}>
          <ButtonLink to={getHomePath(language)}>{texts.seeProducts}</ButtonLink>
        </Message>
      ) : (
        <>
          <h1>{texts.cart}</h1>
          <CartList lines={lines} catalog={catalog} onChange={setGrams} onRemove={removeItem} />
          <section className={styles.summary}>
            <Totals itemsTotal={getItemsTotal(lines)} deliveryFee={settings.deliveryFee} />
            <DeliveryArea settings={settings} />
            <p className={styles.note}>{texts.estimateNote}</p>
            {settings.acceptingOrders && (
              <ButtonLink to={localizePath('/checkout', language)}>{texts.goToCheckout}</ButtonLink>
            )}
          </section>
        </>
      )}
    </div>
  )
}
