import type { Catalog } from '../../api/catalog.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatCount } from '../../i18n/format.ts'
import styles from './CatalogFilters.module.css'
import type { Filters } from './filterProducts.ts'
import { FilterGroup } from './FilterGroup.tsx'

type CatalogFiltersProps = {
  catalog: Catalog
  filters: Filters
  shownCount: number
  onChange: (changes: Partial<Filters>) => void
}

export function CatalogFilters({ catalog, filters, shownCount, onChange }: CatalogFiltersProps) {
  const { language, texts } = useLanguage()

  return (
    <div className={styles.filters}>
      <FilterGroup
        name="category"
        label={texts.category}
        items={catalog.categories}
        selected={filters.category}
        onSelect={(category) => onChange({ category })}
      />
      <FilterGroup
        name="variant"
        label={texts.variant}
        items={catalog.variants}
        selected={filters.variant}
        onSelect={(variant) => onChange({ variant })}
      />
      <p className={styles.count} role="status">
        {texts.shownProducts}: {formatCount(shownCount, language)}
      </p>
    </div>
  )
}
