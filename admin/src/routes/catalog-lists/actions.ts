import { redirect } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { addListItem, changeListItem, reorderList } from '../../api/catalogLists.ts'
import type { ListName } from '../../api/catalogLists.ts'
import { toActionError } from '../actionError.ts'
import { readText } from '../formData.ts'
import { toListName } from './lists.ts'

/** What the buttons in a list ask for, sent as JSON. */
export type ListChange =
  | { list: ListName; type: 'visibility'; id: number; isActive: boolean }
  | { list: ListName; type: 'order'; ids: number[] }

export async function changeListAction({ request }: ActionFunctionArgs) {
  const change = (await request.json()) as ListChange
  try {
    if (change.type === 'order') await reorderList(change.list, change.ids)
    else await changeListItem(change.list, change.id, { isActive: change.isActive })
    return null
  } catch (error) {
    return toActionError(error)
  }
}

/** Adds a name, or changes one when there is an id in the address. */
export async function saveNamesAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  const list = toListName(params.list)
  const names = { nameAr: readText(form, 'nameAr'), nameEn: readText(form, 'nameEn') }
  try {
    if (params.id === undefined) await addListItem(list, names)
    else await changeListItem(list, Number(params.id), names)
    return redirect('/catalog-lists')
  } catch (error) {
    return toActionError(error)
  }
}
