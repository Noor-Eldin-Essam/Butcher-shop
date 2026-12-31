import { getList } from '../../api/catalogLists.ts'

export async function catalogListsLoader() {
  const [categories, variants] = await Promise.all([getList('categories'), getList('variants')])
  return { categories, variants }
}
