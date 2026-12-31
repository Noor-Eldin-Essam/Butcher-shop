import { Outlet, useLoaderData, useSearchParams } from 'react-router'
import { Message } from '../../components/Message.tsx'
import { PageHeader } from '../../components/PageHeader.tsx'
import { CustomerList } from './CustomerList.tsx'
import { CustomerSearch } from './CustomerSearch.tsx'
import type { customersLoader } from './loader.ts'

export function CustomersRoute() {
  const { customers, hasMore } = useLoaderData<typeof customersLoader>()
  const [searchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''

  if (customers.length === 0 && search === '') {
    return <Message title="لسه مفيش عملاء" text="أي حد يعمل حساب من المتجر هيظهر هنا." />
  }

  return (
    <>
      <PageHeader title="العملاء" />
      <CustomerSearch key={search} initialText={search} />
      {customers.length === 0 ? (
        <Message title="مفيش عميل كده" text="جرّب جزء من الاسم، أو الموبايل، أو الإيميل." />
      ) : (
        <CustomerList customers={customers} hasMore={hasMore} />
      )}
      <Outlet />
    </>
  )
}
