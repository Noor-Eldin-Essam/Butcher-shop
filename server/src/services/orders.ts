import { createOrder, findCustomerOrder, findCustomerOrders } from '../repositories/orders.ts'
import type { NewOrder, OrderFacts, OrderRow } from '../repositories/orders.ts'
import { cleanAddress, getAddress } from './address.ts'
import type { Address } from './address.ts'
import { BusinessError } from './errors.ts'
import { cleanName } from './names.ts'
import { normalizePhone } from './phone.ts'
import { cancelOwnOrder, isWeighed } from './orderChanges.ts'
import { loadPage } from './pages.ts'
import { getLineTotal, getOrderTotal } from './pricing.ts'
import { isProductVisible } from './products.ts'
import { getTransferDetails, isPaymentAvailable } from './settings.ts'
import type { PaymentMethod } from './settings.ts'
import { MIN_ORDER_GRAMS } from './stock.ts'

// Nobody pays before delivery, so these limits keep made-up orders from emptying the shop
const MAX_ITEM_GRAMS = 50_000
const MAX_ITEMS = 20
const MAX_PENDING_ORDERS = 3
// Cancelled ones count, or ordering and cancelling could ring the shop's bell all day
const MAX_ORDERS_PER_HOUR = 10
const MAX_NAME_LENGTH = 80
// Home, work and family. The one that was not used for the longest time makes room
const MAX_SAVED_ADDRESSES = 5

export type OrderRequest = {
  userId: number
  requestId: string
  items: { productId: number; grams: number }[]
  contactName: string
  contactPhone: string
  address: Address
  notes: string | null
  paymentMethod: PaymentMethod
  /** The total the customer saw. Only compared with ours, never used as a price */
  expectedTotal: number
}

const toCustomerOrder = (order: OrderRow) => ({
  id: order.id,
  status: order.status,
  createdAt: order.createdAt,
  contactName: order.contactName,
  contactPhone: order.contactPhone,
  address: getAddress(order),
  notes: order.notes,
  paymentMethod: order.paymentMethod,
  paidAt: order.paidAt,
  receiptAt: order.receiptAt,
  deliveryFee: order.deliveryFee,
  total: order.total,
  items: order.items.map((item) => ({
    id: item.id,
    categoryNameAr: item.categoryNameAr,
    categoryNameEn: item.categoryNameEn,
    variantNameAr: item.variantNameAr,
    variantNameEn: item.variantNameEn,
    pricePerKg: item.pricePerKg,
    requestedGrams: item.requestedGrams,
    actualGrams: item.actualGrams,
    lineTotal: item.lineTotal,
  })),
})

export type CustomerOrder = ReturnType<typeof toCustomerOrder>

/** Ordered by the quarter kilo, starting from one. */
const isOrderWeight = (grams: number) =>
  Number.isInteger(grams) && grams >= MIN_ORDER_GRAMS && grams <= MAX_ITEM_GRAMS && grams % MIN_ORDER_GRAMS === 0

function checkItems(items: OrderRequest['items']) {
  if (items.length === 0) throw new BusinessError('empty_order')
  if (items.length > MAX_ITEMS) throw new BusinessError('too_many_items')
  if (!items.every(({ grams }) => isOrderWeight(grams))) throw new BusinessError('invalid_weight')
}

/** The rules that depend on what the shop has right now. The prices in the result are the shop's own. */
function decideOrder(request: OrderRequest, delivery: Pick<NewOrder, 'contactName' | 'contactPhone' | 'address'>) {
  return ({ settings, pendingCount, recentCount, products }: OrderFacts): NewOrder => {
    const { deliveryFee } = settings
    if (!settings.acceptingOrders || deliveryFee === null) throw new BusinessError('orders_closed')
    if (!isPaymentAvailable(settings, request.paymentMethod)) throw new BusinessError('payment_unavailable')
    if (pendingCount >= MAX_PENDING_ORDERS) throw new BusinessError('too_many_pending')
    if (recentCount >= MAX_ORDERS_PER_HOUR) throw new BusinessError('too_many_attempts')

    const forSale = new Map(products.filter(isProductVisible).map((product) => [product.id, product]))
    const lines = request.items.map(({ productId, grams }) => ({ productId, grams, product: forSale.get(productId) }))
    const unavailable = lines.filter(({ product }) => !product).map(({ productId }) => productId)
    if (unavailable.length > 0) throw new BusinessError('product_unavailable', { productIds: unavailable })
    // Says which products, but not how much is left: that is the owner's business
    const short = lines.filter(({ product, grams }) => product && product.stockGrams < grams)
    if (short.length > 0) {
      throw new BusinessError('insufficient_stock', { productIds: short.map(({ productId }) => productId) })
    }

    const items = lines.flatMap(({ productId, grams, product }) =>
      product
        ? {
            productId,
            categoryNameAr: product.category.nameAr,
            categoryNameEn: product.category.nameEn,
            variantNameAr: product.variant.nameAr,
            variantNameEn: product.variant.nameEn,
            pricePerKg: product.pricePerKg,
            requestedGrams: grams,
            lineTotal: getLineTotal(product.pricePerKg, grams),
          }
        : [],
    )
    const total = getOrderTotal(items.map(({ lineTotal }) => lineTotal), deliveryFee)
    if (total !== request.expectedTotal) throw new BusinessError('price_changed', { total })

    return { ...delivery, notes: request.notes, paymentMethod: request.paymentMethod, deliveryFee, total, items }
  }
}

/**
 * Sending the same request id again returns the order it made the first time, whatever the details are now. `isNew` says
 * which of the two it is, so the customer can be told that a new address or payment method is not in it.
 */
export async function placeOrder(request: OrderRequest): Promise<{ order: CustomerOrder; isNew: boolean }> {
  checkItems(request.items)
  const contactName = cleanName(request.contactName, MAX_NAME_LENGTH)
  const contactPhone = normalizePhone(request.contactPhone)
  if (contactPhone === null) throw new BusinessError('invalid_phone')
  const address = cleanAddress(request.address)

  const { userId, requestId, items } = request
  const productIds = items.map(({ productId }) => productId)
  const decide = decideOrder(request, { contactName, contactPhone, address })
  const placed = await createOrder({ userId, requestId, productIds, maxSavedAddresses: MAX_SAVED_ADDRESSES }, decide)
  return { order: toCustomerOrder(placed.order), isNew: placed.isNew }
}

/** `page` starts from 1. */
export async function getCustomerOrders(userId: number, page: number) {
  const { rows, hasMore } = await loadPage(page, (range) => findCustomerOrders(userId, range))
  return { orders: rows.map(toCustomerOrder), hasMore }
}

/** The amount is known only after weighing. A transfer made before that would be too much or too little. */
const isTransferDue = (order: OrderRow) =>
  order.paymentMethod !== 'cash' && order.status !== 'cancelled' && !order.paidAt && isWeighed(order)

/** `transfer` is where to send the money, once it is time to. */
export async function getCustomerOrder(id: number, userId: number) {
  const order = await findCustomerOrder(id, userId)
  if (!order) throw new BusinessError('not_found')
  return { ...toCustomerOrder(order), transfer: isTransferDue(order) ? await getTransferDetails(order.paymentMethod) : null }
}

export async function cancelCustomerOrder(id: number, userId: number): Promise<CustomerOrder> {
  return toCustomerOrder(await cancelOwnOrder(id, userId))
}
