import type { RequestHandler } from 'express'

const READ_ONLY = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * Other sites can make a browser send forms here, but not JSON or an image: that needs CORS, which this server never
 * allows. So every request that changes something must be one of them, even when it has nothing to say ("{}").
 */
export const requireJsonOrImage: RequestHandler = (req, res, next) => {
  if (READ_ONLY.has(req.method) || req.is(['application/json', 'image/*'])) next()
  else res.status(415).json({ error: 'json_required' })
}
