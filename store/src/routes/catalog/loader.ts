import type { LoaderFunctionArgs } from 'react-router'
import { getCatalog } from '../../api/catalog.ts'

export const catalogLoader = ({ request }: LoaderFunctionArgs) => getCatalog(request.signal)
