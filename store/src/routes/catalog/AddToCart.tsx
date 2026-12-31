import { useState } from 'react'
import { getLineTotal } from '../../cart/cart.ts'
import { Button } from '../../components/Button.tsx'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { WeightPicker } from '../../components/WeightPicker.tsx'
import { useCart } from '../../hooks/useCart.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatPrice } from '../../i18n/format.ts'
import { localizePath } from '../../i18n/language.ts'
import styles from './AddToCart.module.css'

const FIRST_GRAMS = 1000
const focus = (element: HTMLElement | null) => element?.focus()

/** Choosing a weight and what it costs. Once the product is in the cart, the weight here is the one in the cart. */
export function AddToCart({ productId, name, pricePerKg }: { productId: number; name: string; pricePerKg: number }) {
  const { items, setGrams } = useCart()
  const [chosenGrams, setChosenGrams] = useState(FIRST_GRAMS)
  const [wasAddedHere, setWasAddedHere] = useState(false)
  const { language, texts } = useLanguage()
  const inCart = items.find((item) => item.productId === productId)
  const grams = inCart?.grams ?? chosenGrams

  const addToCart = () => {
    setGrams(productId, grams)
    setWasAddedHere(true)
  }

  return (
    <div className={styles.add}>
      <WeightPicker
        productName={name}
        grams={grams}
        onChange={(changed) => (inCart ? setGrams(productId, changed) : setChosenGrams(changed))}
      />
      <p className={styles.estimate} role="status">
        {texts.estimate} <strong>{formatPrice(getLineTotal(pricePerKg, grams), language)}</strong>
      </p>
      {inCart ? (
        // It takes the place of the button that was just pressed, so whoever uses the keyboard goes on from here
        <ButtonLink to={localizePath('/cart', language)} quiet ref={wasAddedHere ? focus : undefined}>
          {texts.inCart}
        </ButtonLink>
      ) : (
        <Button aria-label={`${texts.addToCart}: ${name}`} onClick={addToCart}>
          {texts.addToCart}
        </Button>
      )}
    </div>
  )
}
