import { Notice } from '../../components/Notice.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'

/** Products left the cart because they are sold out, or because the shop stopped selling them. */
export function DroppedNotice({ soldOutNames }: { soldOutNames: string[] }) {
  const { texts } = useLanguage()

  return (
    <Notice>
      <p>
        {texts.droppedFromCart}
        {soldOutNames.length > 0 && ` ${texts.soldOut}: ${soldOutNames.join(texts.listSeparator)}.`}
      </p>
    </Notice>
  )
}
