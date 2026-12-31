import { randomInt, randomUUID } from 'node:crypto'
import bcrypt from 'bcrypt'

const COST = 12
// bcrypt ignores everything after this, so a longer password would match without its ending
const MAX_BYTES = 72

// Compared when the email is unknown, so the answer takes as long as it does for a real account
const unknownUserHash = bcrypt.hash(randomUUID(), COST)

export function isPasswordTooLong(password: string): boolean {
  return Buffer.byteLength(password) > MAX_BYTES
}

// Easy to read out on the phone: no letters or digits that look alike
const READABLE = 'abcdefghjkmnpqrstuvwxyz23456789'

/** Three groups of four, such as "k7mf-2xqp-9dhr". */
export function generatePassword(): string {
  const group = () => Array.from({ length: 4 }, () => READABLE[randomInt(READABLE.length)]).join('')
  return `${group()}-${group()}-${group()}`
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, COST)
}

export async function verifyPassword(password: string, hash: string | undefined): Promise<boolean> {
  const matches = await bcrypt.compare(password, hash ?? (await unknownUserHash))
  return matches && hash !== undefined && !isPasswordTooLong(password)
}
