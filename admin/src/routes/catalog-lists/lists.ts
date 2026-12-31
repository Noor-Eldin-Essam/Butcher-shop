import type { ListName } from '../../api/catalogLists.ts'
import { ApiError } from '../../api/client.ts'

export const listTexts: Record<ListName, { title: string; addLabel: string; newTitle: string; empty: string }> = {
  categories: {
    title: 'أنواع اللحمة',
    addLabel: 'ضيف نوع',
    newTitle: 'نوع جديد',
    empty: 'لسه مفيش أنواع. ضيف أول نوع، زي أنجوس.',
  },
  variants: {
    title: 'التقطيعات',
    addLabel: 'ضيف تقطيعة',
    newTitle: 'تقطيعة جديدة',
    empty: 'لسه مفيش تقطيعات. ضيف أول واحدة، زي مفروم.',
  },
}

/** The list in the address. */
export function toListName(value: string | undefined): ListName {
  if (value !== 'categories' && value !== 'variants') throw new ApiError('not_found')
  return value
}
