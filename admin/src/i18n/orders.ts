import type { OrderGroup, OrderStatus, PaymentMethod } from '../api/orders.ts'

export const statusNames: Record<OrderStatus, string> = {
  pending: 'جديد',
  confirmed: 'اتأكد',
  preparing: 'بيتجهّز',
  out_for_delivery: 'خرج للتوصيل',
  delivered: 'اتسلّم',
  cancelled: 'اتلغى',
}

export const groupNames: Record<OrderGroup, string> = {
  new: 'الجديدة',
  active: 'الشغالة',
  receipts: 'إيصالات للمراجعة',
  delivered: 'اتسلّمت',
  cancelled: 'اتلغت',
}

export const paymentNames: Record<PaymentMethod, string> = { cash: 'كاش عند الاستلام', instapay: 'تحويل إنستاباي', wallet: 'تحويل محفظة' }
