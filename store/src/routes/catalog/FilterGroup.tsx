import type { CatalogItem } from '../../api/catalog.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { getName } from '../../i18n/names.ts'
import styles from './FilterGroup.module.css'

type FilterGroupProps = {
  name: string
  label: string
  items: CatalogItem[]
  selected: string | null
  onSelect: (slug: string | null) => void
}

/** One choice from a list, or all of it. With a choice that is not in the list, nothing looks selected. */
export function FilterGroup({ name, label, items, selected, onSelect }: FilterGroupProps) {
  const { language, texts } = useLanguage()
  const options = [{ slug: null, text: texts.all }, ...items.map((item) => ({ slug: item.slug, text: getName(item, language) }))]

  return (
    <fieldset className={styles.group}>
      <legend>{label}</legend>
      <div className={styles.options}>
        {options.map(({ slug, text }) => (
          <label key={slug ?? ''}>
            <input type="radio" name={name} checked={slug === selected} onChange={() => onSelect(slug)} />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
