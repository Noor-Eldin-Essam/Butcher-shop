import { Router } from 'express'
import { getImage } from '../services/productImages.ts'

export const imageRoutes = Router()

imageRoutes.get('/:name', async (req, res) => {
  const image = await getImage(req.params.name)
  // An image never changes under the same name
  res.set('Cache-Control', 'public, max-age=31536000, immutable').type('webp').send(image)
})
