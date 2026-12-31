import { Router } from 'express'
import { getSavedAddresses } from '../../services/address.ts'
import { getUserId } from '../currentUser.ts'

export const addressRoutes = Router()

addressRoutes.get('/', async (_req, res) => {
  res.json({ addresses: await getSavedAddresses(getUserId(res)) })
})
