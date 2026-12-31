import nodemailer from 'nodemailer'

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = process.env
const port = Number(SMTP_PORT || 465)

const transport =
  SMTP_HOST && MAIL_FROM
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port,
        // 465 is encrypted from the start, and the others after the first words. The password never goes without that
        secure: port === 465,
        requireTLS: Boolean(SMTP_USER),
        ...(SMTP_USER && { auth: { user: SMTP_USER, pass: SMTP_PASSWORD ?? '' } }),
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 20_000,
      })
    : null

/** Whether the shop has a mail service. Without one the rest still works. */
export const isMailReady = transport !== null

export type Mail = { to: string; subject: string; text: string; html: string }

export async function sendMail(mail: Mail): Promise<void> {
  if (!transport) throw new Error('No mail service is set')
  await transport.sendMail({ from: { name: 'كيلو وربع', address: MAIL_FROM ?? '' }, ...mail })
}
