import type { ListItem } from '../../api/catalogLists.ts'
import { Field } from '../../components/Field.tsx'
import styles from './ProductFilters.module.css'

type FilterProps = { name: string; label: string; items: ListItem[]; value: string | null; onChange: (value: string) => void }

function Filter({ name, label, items, value, onChange }: FilterProps) {
  return (
    <Field label={label}>
      <select name={name} value={value ?? ''} onChange={(event) => onChange(event.target.value)}>
        <option value="">الكل</option>
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.nameAr}
          </option>
        ))}
      </select>
    </Field>
  )
}

type ProductFiltersProps = {
  categories: ListItem[]
  variants: ListItem[]
  values: { category: string | null; variant: string | null }
  onChange: (name: string, value: string) => void
}

export function ProductFilters({ categories, variants, values, onChange }: ProductFiltersProps) {
  return (
    <div className={styles.filters}>
      <Filter
        name="category"
        label="النوع"
        items={categories}
        value={values.category}
        onChange={(value) => onChange('category', value)}
      />
      <Filter
        name="variant"
        label="التقطيعة"
        items={variants}
        value={values.variant}
        onChange={(value) => onChange('variant', value)}
      />
    </div>
  )
}
