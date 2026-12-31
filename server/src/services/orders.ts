import { createOrder, findCustomerOrder } from '../repositories/orders.ts'
import type { NewOrder, OrderFacts } from '../repositories/orders.ts'
import { BusinessError } from './errors.ts'
import { cleanName } from './names.ts'
import { normalizePhone } from './phone.ts'
import { getLineTotal, getOrderTotal } from './pricing.ts'
import { isProductVisible } from './products.ts'
import { canPayByTransfer } from './settings.ts'
import { MIN_ORDER_GRAMS } from './stock.ts'

// Nobody pays before delivery, so these limits keep made-up orders from emptying the shop
const MAX_ITEM_GRAMS = 50_000
const MAX_ITEMS = 20
const MAX_PENDING_ORDERS = 3
const MAX_NAME_LENGTH = 80
const MIN_ADDRESS_LENGTH = 10

export const PAYMENT_METHODS = ['cash', 'transfer'] as const

export type OrderRequest = {
  userId: number
  requestId: string
  items: { productId: number; grams: number }[]
  contactName: string
  contactPhone: string
  address: string
  notes: string | null
  paymentMethod: (typeof PAYMENT_METHODS)[number]
  /** The total the customer saw. Only compared with ours, never used as a price */
  expectedTotal: number
}

type OrderRow = NonNullable<Awaited<ReturnType<typeof findCustomerOrder>>>

const toCustomerOrder = (order: OrderRow) => ({
  id: order.id,
  status: order.status,
  createdAt: order.createdAt,
  contactName: order.contactName,
  contactPhone: order.contactPhone,
  address: order.address,
  notes: order.notes,
  paymentMethod: order.paymentMethod,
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
  return ({ settings, pendingCount, products }: OrderFacts): NewOrder => {
    const { deliveryFee } = settings
    if (!settings.acceptingOrders || deliveryFee === null) throw new BusinessError('orders_closed')
    if (request.paymentMethod === 'transfer' && !canPayByTransfer(settings)) {
      throw new BusinessError('payment_unavailable')
    }
    if (pendingCount >= MAX_PENDING_ORDERS) throw new BusinessError('too_many_pending')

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

/** Sending the same request id again returns the order it made the first time. */
export async function placeOrder(request: OrderRequest): Promise<CustomerOrder> {
  checkItems(request.items)
  const contactName = cleanName(request.contactName, MAX_NAME_LENGTH)
  const contactPhone = normalizePhone(request.contactPhone)
  if (contactPhone === null) throw new BusinessError('invalid_phone')
  if (request.address.length < MIN_ADDRESS_LENGTH) throw new BusinessError('invalid_address')

  const { userId, requestId, items, address } = request
  const productIds = items.map(({ productId }) => productId)
  const decide = decideOrder(request, { contactName, contactPhone, address })
  return toCustomerOrder(await createOrder({ userId, requestId, productIds }, decide))
}

export async function getCustomerOrder(id: number, userId: number): Promise<CustomerOrder> {
  const order = await findCustomerOrder(id, userId)
  if (!order) throw new BusinessError('not_found')
  return toCustomerOrder(order)
}
