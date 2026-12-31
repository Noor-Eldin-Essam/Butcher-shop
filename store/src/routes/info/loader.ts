import type { LoaderFunctionArgs } from 'react-router'
import { getSettings } from '../../api/settings.ts'

export const infoLoader = ({ request }: LoaderFunctionArgs) => getSettings(request.signal)
