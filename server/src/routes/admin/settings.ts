import { Router } from 'express'
import type { Settings } from '../../repositories/settings.ts'
import { changeShopSettings, getShopSettings } from '../../services/settings.ts'
import { isObject, parseOptionalText, sendInvalidRequest } from '../parse.ts'

const TEXT_LENGTHS = {
  deliveryAreaAr: 200,
  deliveryAreaEn: 200,
  contactPhone: 30,
  instapayAccount: 100,
  instapayName: 80,
  walletNumber: 30,
  walletName: 80,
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
  const instapayAccount = text('instapayAccount')
  const instapayName = text('instapayName')
  const walletNumber = text('walletNumber')
  const walletName = text('walletName')
  if (deliveryAreaAr === undefined || deliveryAreaEn === undefined || contactPhone === undefined) return null
  if (instapayAccount === undefined || instapayName === undefined) return null
  if (walletNumber === undefined || walletName === undefined) return null
  const delivery = { deliveryFee, deliveryAreaAr, deliveryAreaEn }
  const accounts = { instapayAccount, instapayName, walletNumber, walletName }
  return { acceptingOrders, contactPhone, ...delivery, ...accounts }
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
