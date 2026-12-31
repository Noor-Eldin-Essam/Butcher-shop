import { request } from './client.ts'

/** The two lists that make up products. The names are the ones the server uses in its addresses. */
export type ListName = 'categories' | 'variants'
export type ListItem = { id: number; nameAr: string; nameEn: string; isActive: boolean }

export async function getList(list: ListName): Promise<ListItem[]> {
  const { items } = (await request(`/admin/${list}`)) as { items: ListItem[] }
  return items
}

export async function addListItem(list: ListName, names: { nameAr: string; nameEn: string }): Promise<void> {
  await request(`/admin/${list}`, { method: 'POST', body: names })
}

export async function changeListItem(list: ListName, id: number, changes: Partial<Omit<ListItem, 'id'>>): Promise<void> {
  await request(`/admin/${list}/${id}`, { method: 'PATCH', body: changes })
}

export async function reorderList(list: ListName, ids: number[]): Promise<void> {
  await request(`/admin/${list}/order`, { method: 'PUT', body: { ids } })
}
