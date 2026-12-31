import { Prisma } from '../data/generated/client.ts'

/** The row breaks a unique constraint: there is already one like it. */
export class DuplicateRowError extends Error {}

/** The row, or one it points to, does not exist. */
export class MissingRowError extends Error {}

/** Turns the database errors that services react to into ones that do not depend on Prisma. */
export async function translateErrors<T>(query: Promise<T>): Promise<T> {
  try {
    return await query
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') throw new DuplicateRowError('Row already exists', { cause: error })
      if (error.code === 'P2003' || error.code === 'P2025') throw new MissingRowError('Row not found', { cause: error })
    }
    throw error
  }
}
