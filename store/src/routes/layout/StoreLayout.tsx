import { Outlet, useLoaderData } from 'react-router'
import { StoreFrame } from '../../components/StoreFrame.tsx'
import type { layoutLoader } from './loader.ts'

export function StoreLayout() {
  const user = useLoaderData<typeof layoutLoader>()

  return (
    <StoreFrame user={user}>
      <Outlet />
    </StoreFrame>
  )
}
