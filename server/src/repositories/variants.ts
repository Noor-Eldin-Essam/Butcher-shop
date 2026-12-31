import { prisma } from '../data/client.ts'
import { translateErrors } from './errors.ts'
import type { ListItem, ListItemChanges, ListItemDetails, ListRepository } from './listRepository.ts'

export const variants: ListRepository = {
  findAll(): Promise<ListItem[]> {
    return prisma.variant.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] })
  },

  async create(details: ListItemDetails): Promise<ListItem> {
    const last = await prisma.variant.aggregate({ _max: { sortOrder: true } })
    return translateErrors(prisma.variant.create({ data: { ...details, sortOrder: (last._max.sortOrder ?? -1) + 1 } }))
  },

  update(id: number, changes: ListItemChanges): Promise<ListItem> {
    return translateErrors(prisma.variant.update({ where: { id }, data: changes }))
  },

  async saveOrder(ids: number[]): Promise<void> {
    await translateErrors(
      prisma.$transaction(ids.map((id, sortOrder) => prisma.variant.update({ where: { id }, data: { sortOrder } }))),
    )
  },
}
