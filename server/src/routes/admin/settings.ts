import { Router } from 'express'
import type { Settings } from '../../repositories/settings.ts'
import { changeShopSettings, getShopSettings } from '../../services/settings.ts'
import { isObject, parseOptionalText, sendInvalidRequest } from '../parse.ts'

const TEXT_LENGTHS = {
  deliveryAreaAr: 200,
  deliveryAreaEn: 200,
  contactPhone: 30,
  transferAccount: 100,
  transferName: 80,
}

/** All the settings, every time: a missing one is a mistake and not a wish to clear it. */
function parseSettings(body: unknown): Settings | null {
  if (!isObject(body)) return null
  const { acceptingOrders, deliveryFee } = body
  if (typeof acceptingOrders !== 'boolean' || (deliveryFee !== null && typeof deliveryFee !== 'number')) return null
  const text = (field: keyof typeof TEXT_LENGTHS) => parseOptionalText(body[field], TEXT_LENGTHS[field])
  const deliveryAreaAr = text('deliveryAreaAr')
  const deliveryAreaEn = text('deliveryAreaEn')
  const contactPhone = text('contactPhone')
  const transferAccount = text('transferAccount')
  const transferName = text('transferName')
  if (deliveryAreaAr === undefined || deliveryAreaEn === undefined || contactPhone === undefined) return null
  if (transferAccount === undefined || transferName === undefined) return null
  return { acceptingOrders, deliveryFee, deliveryAreaAr, deliveryAreaEn, contactPhone, transferAccount, transferName }
}

export const settingsRoutes = Router()

settingsRoutes.get('/', async (_req, res) => {
  res.json({ settings: await getShopSettings() })
})

settingsRoutes.put('/', async (req, res) => {
  const settings = parseSettings(req.body)
  if (!settings) return sendInvalidRequest(res)
  res.json({ settings: await changeShopSettings(settings) })
})
