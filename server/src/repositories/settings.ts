import { prisma } from '../data/client.ts'
import type { ShopSettings } from '../data/generated/client.ts'

export type Settings = Omit<ShopSettings, 'id' | 'updatedAt'>

// The migration adds the one row, so it is always there
const theRow = { id: 1 }
const omit = { id: true, updatedAt: true }

export function findSettings(): Promise<Settings> {
  return prisma.shopSettings.findUniqueOrThrow({ where: theRow, omit })
}

export function updateSettings(settings: Settings): Promise<Settings> {
  return prisma.shopSettings.update({ where: theRow, data: settings, omit })
}
