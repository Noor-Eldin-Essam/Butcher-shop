import type { ListItem } from '../../api/catalogLists.ts'
import { Button } from '../../components/Button.tsx'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import styles from './CatalogListRow.module.css'

type CatalogListRowProps = {
  item: ListItem
  editPath: string
  isFirst: boolean
  isLast: boolean
  onMove: (step: 1 | -1) => void
  onToggle: () => void
}

export function CatalogListRow({ item, editPath, isFirst, isLast, onMove, onToggle }: CatalogListRowProps) {
  // aria-disabled, not disabled: a button that disappears from the keyboard's path would lose the focus after a move
  return (
    <li className={styles.row}>
      <div className={styles.names}>
        <strong>{item.nameAr}</strong>
        <span lang="en" dir="ltr">
          {item.nameEn}
        </span>
        {!item.isActive && <StatusBadge tone="neutral">مخفي</StatusBadge>}
      </div>
      <div className={styles.actions}>
        <Button
          look="quiet"
          aria-label={`طلّع ${item.nameAr} لفوق`}
          aria-disabled={isFirst}
          onClick={() => !isFirst && onMove(-1)}
        >
          ↑
        </Button>
        <Button
          look="quiet"
          aria-label={`نزّل ${item.nameAr} لتحت`}
          aria-disabled={isLast}
          onClick={() => !isLast && onMove(1)}
        >
          ↓
        </Button>
        <Button look="quiet" aria-label={`${item.isActive ? 'إخفاء' : 'إظهار'} ${item.nameAr}`} onClick={onToggle}>
          {item.isActive ? 'إخفاء' : 'إظهار'}
        </Button>
        <ButtonLink look="quiet" to={editPath} aria-label={`تعديل ${item.nameAr}`}>
          تعديل
        </ButtonLink>
      </div>
    </li>
  )
}
