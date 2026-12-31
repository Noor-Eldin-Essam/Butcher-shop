import type { OrderDetails } from '../../api/orders.ts'
import { PhoneLink } from '../../components/PhoneLink.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatPrice } from '../../i18n/format.ts'
import { CopyButton } from './CopyButton.tsx'
import styles from './TransferDetails.module.css'

type TransferDetailsProps = { total: number; transfer: OrderDetails['transfer']; shopPhone: string | null }

/** How much to send, and where. Without an account, the shop has stopped taking transfers since the order was made. */
export function TransferDetails({ total, transfer, shopPhone }: TransferDetailsProps) {
  const { language, texts } = useLanguage()

  return (
    <div className={styles.details}>
      <p>
        {texts.transferNow} <strong className={styles.amount}>{formatPrice(total, language)}</strong>
      </p>
      {transfer ? (
        <dl>
          <div>
            <dt>{texts.transferTo}</dt>
            <dd>
              <strong dir="ltr">{transfer.account}</strong> <CopyButton text={transfer.account} />
            </dd>
          </div>
          {transfer.name && (
            <div>
              <dt>{texts.transferName}</dt>
              <dd>
                <bdi>{transfer.name}</bdi>
              </dd>
            </div>
          )}
        </dl>
      ) : (
        shopPhone && (
          <p>
            {texts.transferAsk} <PhoneLink phone={shopPhone} />
          </p>
        )
      )}
      <p className={styles.note}>{texts.transferPending}</p>
    </div>
  )
}
