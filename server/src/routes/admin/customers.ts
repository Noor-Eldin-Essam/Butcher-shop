import { Router } from 'express'
import { resetCustomerPassword, searchCustomers } from '../../services/customers.ts'
import { getId, parseOptionalText, sendInvalidRequest } from '../parse.ts'

const MAX_SEARCH_LENGTH = 254

export const customerRoutes = Router()

customerRoutes.get('/', async (req, res) => {
  const search = parseOptionalText(req.query.search ?? null, MAX_SEARCH_LENGTH)
  if (search === undefined) return sendInvalidRequest(res)
  res.json(await searchCustomers(search ?? ''))
})

customerRoutes.post('/:id/reset-password', async (req, res) => {
  res.json({ password: await resetCustomerPassword(getId(req)) })
})
