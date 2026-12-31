import { useLoaderData, useNavigation } from 'react-router'
import { PageHeader } from '../../components/PageHeader.tsx'
import { useActionResult } from '../../hooks/useActionResult.ts'
import type { saveSettingsAction } from './action.ts'
import type { settingsLoader } from './loader.ts'
import { SettingsForm } from './SettingsForm.tsx'

export function SettingsRoute() {
  const settings = useLoaderData<typeof settingsLoader>()
  const result = useActionResult<typeof saveSettingsAction>()
  const isSubmitting = useNavigation().formMethod !== undefined

  return (
    <>
      <PageHeader title="الإعدادات" />
      <SettingsForm
        settings={settings}
        error={isSubmitting ? undefined : result?.error}
        isSaved={!isSubmitting && result !== undefined && !result.error}
        isSubmitting={isSubmitting}
      />
    </>
  )
}
