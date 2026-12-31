import { BusinessError } from './errors.ts'

/** The name on one line without extra spaces. Refuses an empty one, a longer one, and control characters. */
export function cleanName(value: string, maxLength: number): string {
  const name = value.trim().replace(/\s+/g, ' ')
  if (name === '' || name.length > maxLength || /\p{Cc}/u.test(name)) throw new BusinessError('invalid_name')
  return name
}
