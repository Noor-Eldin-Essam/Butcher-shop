import type { OrderGroup } from '../../api/orders.ts'

export const ORDER_GROUPS: OrderGroup[] = ['new', 'active', 'receipts', 'delivered', 'cancelled']

/** Which orders the address asks for. Whatever it does not say, or says wrong, is the first page of the new ones. */
export function readOrderView(params: URLSearchParams): { group: OrderGroup; page: number } {
  const group = ORDER_GROUPS.find((known) => known === params.get('group')) ?? 'new'
  const page = /^[1-9]\d{0,3}$/.test(params.get('page') ?? '') ? Number(params.get('page')) : 1
  return { group, page }
}

export const getOrdersPath = (group: OrderGroup, page = 1) =>
  `/orders?group=${group}${page > 1 ? `&page=${page}` : ''}`
