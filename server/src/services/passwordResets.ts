import { createHash, randomBytes } from 'node:crypto'
import { isMailReady, sendMail } from '../repositories/mail.ts'
import { createPasswordReset, findPasswordReset, usePasswordReset } from '../repositories/passwordResets.ts'
import { checkNewPassword, startSession, toCurrentUser } from './auth.ts'
import { normalizeEmail } from './email.ts'
import { BusinessError } from './errors.ts'
import { hashPassword } from './passwords.ts'
import { getResetMail } from './resetMail.ts'
import type { Language } from './resetMail.ts'

const LIFETIME_MS = 60 * 60 * 1000
// Within the hour that a link lives. Enough for one that got lost, and too few to fill somebody's inbox
const MAX_LINKS = 3
// Never from the request: whoever sends it could make the link lead to their own site
const storeUrl = process.env.STORE_URL ?? 'http://localhost:5173'

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

/** Whether customers can get a new password by themselves. */
export const canResetPassword = isMailReady

async function sendLink(email: string, token: string, language: Language): Promise<void> {
  try {
    // After "#", so it is not sent to any server when the page opens, and stays out of the logs
    const path = `${language === 'en' ? '/en' : ''}/reset-password#${token}`
    await sendMail({ to: email, ...getResetMail(storeUrl + path, language) })
  } catch (error) {
    // Only the code: the message may have the customer's address in it
    const code = error instanceof Error && 'code' in error ? error.code : 'unknown'
    console.error('Could not send a password link:', code)
  }
}

/**
 * Sends a link for a new password, if a customer has this email. Says nothing about whether one does, and does not wait
 * for the mail service, because the time it takes would say it too.
 */
export async function requestPasswordReset(input: { email: string; language: Language }): Promise<void> {
  const email = normalizeEmail(input.email)
  if (email === null) throw new BusinessError('invalid_email')
  if (!isMailReady) throw new BusinessError('mail_unavailable')
  const token = randomBytes(32).toString('base64url')
  const link = { email, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + LIFETIME_MS), limit: MAX_LINKS }
  if (await createPasswordReset(link)) void sendLink(email, token, input.language)
}

/** The link works once. It shows that the email is theirs, so it also logs them in. */
export async function resetPassword(input: { token: string; password: string }) {
  checkNewPassword(input.password)
  const tokenHash = hashToken(input.token)
  // Asked again when it is used. This one is to not work on a password for a link that somebody made up
  if ((await findPasswordReset(tokenHash)) === null) throw new BusinessError('invalid_reset_link')
  const user = await usePasswordReset(tokenHash, await hashPassword(input.password))
  if (!user) throw new BusinessError('invalid_reset_link')
  return { user: toCurrentUser(user), token: await startSession(user.id) }
}
