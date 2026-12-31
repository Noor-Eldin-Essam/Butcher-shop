import type { LoaderFunctionArgs } from 'react-router'
import { getOrder } from '../../api/orders.ts'

export const orderLoader = ({ params }: LoaderFunctionArgs) => getOrder(Number(params.id))
