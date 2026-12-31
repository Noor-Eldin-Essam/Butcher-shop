import { useNavigate, useParams, useRouteLoaderData } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { Field } from '../../components/Field.tsx'
import { useActionResult } from '../../hooks/useActionResult.ts'
import type { saveNamesAction } from './actions.ts'
import { listTexts, toListName } from './lists.ts'
import type { catalogListsLoader } from './loader.ts'

const MAX_NAME_LENGTH = 40

/** The two names of a category or variant: a new one, or the one in the address. */
export function NamesDialog() {
  const params = useParams()
  const list = toListName(params.list)
  const items = useRouteLoaderData<typeof catalogListsLoader>('catalog-lists')?.[list]
  const item = items?.find((candidate) => String(candidate.id) === params.id)
  const result = useActionResult<typeof saveNamesAction>()
  const navigate = useNavigate()
  const close = () => void navigate('/catalog-lists')

  if (params.id !== undefined && !item) throw new ApiError('not_found')

  return (
    <Dialog title={item ? `تعديل ${item.nameAr}` : listTexts[list].newTitle} onClose={close}>
      <DialogForm error={result?.error} submitLabel="احفظ" onCancel={close}>
        <Field label="الاسم بالعربي">
          <input name="nameAr" maxLength={MAX_NAME_LENGTH} autoComplete="off" required defaultValue={item?.nameAr} />
        </Field>
        <Field label="الاسم بالإنجليزي">
          <input
            name="nameEn"
            dir="ltr"
            maxLength={MAX_NAME_LENGTH}
            autoComplete="off"
            required
            defaultValue={item?.nameEn}
          />
        </Field>
      </DialogForm>
    </Dialog>
  )
}
