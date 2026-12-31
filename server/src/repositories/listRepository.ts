export type ListItemDetails = { nameAr: string; nameEn: string; slug: string }
export type ListItemChanges = Partial<{ nameAr: string; nameEn: string; isActive: boolean }>
export type ListItem = ListItemDetails & { id: number; sortOrder: number; isActive: boolean }

/** What categories and variants have in common: two ordered lists that can be hidden but not deleted. */
export type ListRepository = {
  findAll(): Promise<ListItem[]>
  create(details: ListItemDetails): Promise<ListItem>
  update(id: number, changes: ListItemChanges): Promise<ListItem>
  saveOrder(ids: number[]): Promise<void>
}
