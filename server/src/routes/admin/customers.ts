import { Router } from 'express'
import { blockCustomer, resetCustomerPassword, searchCustomers } from '../../services/customers.ts'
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

customerRoutes.post('/:id/block', async (req, res) => {
  await blockCustomer(getId(req), true)
  res.sendStatus(204)
})

customerRoutes.post('/:id/unblock', async (req, res) => {
  await blockCustomer(getId(req), false)
  res.sendStatus(204)
})
