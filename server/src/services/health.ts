import { pingDatabase } from '../repositories/health.ts'

export async function isDatabaseAvailable(): Promise<boolean> {
  try {
    await pingDatabase()
    return true
  } catch (error) {
    console.error('Database health check failed:', error)
    return false
  }
}
