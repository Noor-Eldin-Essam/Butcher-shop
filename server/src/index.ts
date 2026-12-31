import express from 'express'
import db from './db.ts'

const app = express()
const port = Number(process.env.PORT ?? 4000)

app.use(express.json())

app.get('/api/health', async (_req, res) => {
  try {
    await db.query('SELECT 1')
    res.json({ status: 'ok', database: 'ok' })
  } catch (error) {
    console.error('Database health check failed:', error)
    res.status(503).json({ status: 'error', database: 'unavailable' })
  }
})

app.listen(port, (error) => {
  if (error) throw error
  console.log(`Server running on http://localhost:${port}`)
})
