import { DuplicateRowError, MissingRowError } from '../repositories/errors.ts'
import type { ListItem, ListItemChanges, ListRepository } from '../repositories/listRepository.ts'
import { BusinessError } from './errors.ts'
import { createSlug } from './slug.ts'

const MAX_NAME_LENGTH = 40

function cleanName(value: string): string {
  const name = value.trim().replace(/\s+/g, ' ')
  if (name === '' || name.length > MAX_NAME_LENGTH || /\p{Cc}/u.test(name)) throw new BusinessError('invalid_name')
  return name
}


const toBusinessError = (error: unknown) => {
  if (error instanceof DuplicateRowError) return new BusinessError('name_taken')
  if (error instanceof MissingRowError) return new BusinessError('not_found')
  return error
}

/** The rules categories and variants share. Neither can be deleted, because old orders will point to them. */
export function createCatalogListService(repository: ListRepository) {
  /** The slug for a name nobody else has now. The database also refuses a slug that a renamed item still holds. */
  async function getFreeSlug(nameEn: string, ownId?: number): Promise<string> {
    const slug = createSlug(nameEn)
    if (slug === null) throw new BusinessError('invalid_name')
    const items = await repository.findAll()
    if (items.some((item) => item.id !== ownId && createSlug(item.nameEn) === slug)) throw new BusinessError('name_taken')
    return slug
  }

  return {
    getAll: (): Promise<ListItem[]> => repository.findAll(),

    async add(input: { nameAr: string; nameEn: string }): Promise<ListItem> {
      const nameAr = cleanName(input.nameAr)
      const nameEn = cleanName(input.nameEn)
      const slug = await getFreeSlug(nameEn)
      try {
        return await repository.create({ nameAr, nameEn, slug })
      } catch (error) {
        throw toBusinessError(error)
      }
    },

    /** The slug stays as it was, because it is part of links to the store. */
    async change(id: number, input: ListItemChanges): Promise<ListItem> {
      const changes = { ...input }
      if (input.nameAr !== undefined) changes.nameAr = cleanName(input.nameAr)
      if (input.nameEn !== undefined) {
        changes.nameEn = cleanName(input.nameEn)
        await getFreeSlug(changes.nameEn, id)
      }
      try {
        return await repository.update(id, changes)
      } catch (error) {
        throw toBusinessError(error)
      }
    },

    /** Needs every id exactly once, so an order made on an old screen cannot misplace a newer item. */
    async reorder(ids: number[]): Promise<void> {
      const current = new Set((await repository.findAll()).map((item) => item.id))
      const isComplete = ids.length === current.size && new Set(ids).size === ids.length && ids.every((id) => current.has(id))
      if (!isComplete) throw new BusinessError('list_changed')
      await repository.saveOrder(ids)
    },
  }
}

export type CatalogListService = ReturnType<typeof createCatalogListService>
