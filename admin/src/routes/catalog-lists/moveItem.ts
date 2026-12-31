/** A copy with one item moved one place. At the end of the list it stays where it is. */
export function moveItem<T>(items: T[], index: number, step: 1 | -1): T[] {
  const target = index + step
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) return items
  return items.toSpliced(index, 1).toSpliced(target, 0, ...items.slice(index, index + 1))
}
