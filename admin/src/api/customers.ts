import { request } from './client.ts'

export type Customer = { id: number; name: string; email: string; phone: string | null; createdAt: string }
/** `hasMore`: there are others, which a longer search would find. */
export type CustomerList = { customers: Customer[]; hasMore: boolean }

/** The newest customers when the text is empty. */
export async function searchCustomers(text: string): Promise<CustomerList> {
  return (await request(`/admin/customers?${new URLSearchParams({ search: text })}`)) as CustomerList
}

/** Returns the new password, which nobody can see again after this. */
export async function resetCustomerPassword(id: number): Promise<string> {
  const { password } = (await request(`/admin/customers/${id}/reset-password`, { method: 'POST' })) as { password: string }
  return password
}
