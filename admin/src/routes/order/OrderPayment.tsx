import type { Order } from '../../api/orders.ts'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import { formatDateTime, formatPrice } from '../../i18n/numbers.ts'
import { paymentNames } from '../../i18n/orders.ts'
import styles from './OrderPayment.module.css'
import { hasNewReceipt, isWaitingForTransfer, needsRefund } from './payment.ts'
import { Receipt } from './Receipt.tsx'

/** The total, and whether the money came. `isFinal` once everything is weighed. */
export function OrderPayment({ order, isFinal }: { order: Order; isFinal: boolean }) {
  return (
    <div className={styles.payment}>
      <dl>
        <div>
          <dt>التوصيل</dt>
          <dd>{formatPrice(order.deliveryFee)}</dd>
        </div>
        <div className={styles.total}>
          <dt>{isFinal ? 'الإجمالي النهائي' : 'الإجمالي التقريبي'}</dt>
          <dd>{formatPrice(order.total)}</dd>
        </div>
        <div>
          <dt>الدفع</dt>
          <dd>{paymentNames[order.paymentMethod]}</dd>
        </div>
      </dl>
      {order.paidAt && (
        <p>
          <StatusBadge tone="neutral">مدفوع</StatusBadge> {formatDateTime(order.paidAt)}
        </p>
      )}
      {needsRefund(order) && <p className={styles.refund}>الأوردر اتلغى بعد الدفع. رجّع للعميل {formatPrice(order.total)}.</p>}
      {order.receiptAt && <Receipt id={order.id} receiptAt={order.receiptAt} />}
      {isWaitingForTransfer(order) && (
        <div className={styles.transfer}>
          <StatusBadge tone="warning">{hasNewReceipt(order) ? 'راجع الإيصال' : 'مستني التحويل'}</StatusBadge>
          {isFinal ? (
            <ButtonLink look="quiet" to="paid">
              التحويل وصل
            </ButtonLink>
          ) : (
            <span>العميل بيشوف المبلغ بعد ما تكتب الأوزان.</span>
          )}
        </div>
      )}
    </div>
  )
}
