import { useFetcher } from 'react-router'
import type { ListItem, ListName } from '../../api/catalogLists.ts'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { FormError } from '../../components/FormError.tsx'
import type { changeListAction, ListChange } from './actions.ts'
import styles from './CatalogList.module.css'
import { CatalogListRow } from './CatalogListRow.tsx'
import { listTexts } from './lists.ts'
import { moveItem } from './moveItem.ts'

export function CatalogList({ list, items }: { list: ListName; items: ListItem[] }) {
  const fetcher = useFetcher<typeof changeListAction>()
  const isSaving = fetcher.state !== 'idle'
  const { title, addLabel, empty } = listTexts[list]
  const headingId = `list-${list}`

  const send = (change: ListChange) => {
    if (!isSaving) void fetcher.submit(change, { method: 'post', encType: 'application/json', action: '/catalog-lists' })
  }
  const move = (index: number, step: 1 | -1) =>
    send({ list, type: 'order', ids: moveItem(items, index, step).map((item) => item.id) })

  return (
    <section className={styles.list} aria-labelledby={headingId} aria-busy={isSaving}>
      <header>
        <h2 id={headingId}>{title}</h2>
        <ButtonLink look="quiet" to={`/catalog-lists/${list}/new`}>
          {addLabel}
        </ButtonLink>
      </header>
      <FormError code={isSaving ? undefined : fetcher.data?.error} />
      {items.length === 0 && <p className={styles.empty}>{empty}</p>}
      <ol>
        {items.map((item, index) => (
          <CatalogListRow
            key={item.id}
            item={item}
            editPath={`/catalog-lists/${list}/${item.id}`}
            isFirst={index === 0}
            isLast={index === items.length - 1}
            onMove={(step) => move(index, step)}
            onToggle={() => send({ list, type: 'visibility', id: item.id, isActive: !item.isActive })}
          />
        ))}
      </ol>
    </section>
  )
}
