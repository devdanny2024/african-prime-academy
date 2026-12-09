import 'server-only'
import crypto from 'node:crypto'
import { get, run } from './db'

const hash = (t: string) => crypto.createHash('sha256').update(t).digest('hex')

/** One-time password reset token. Only its hash is stored. */
export function createReset(userId: number, minutes: number): string {
  const token = crypto.randomBytes(24).toString('base64url')
  run('DELETE FROM password_resets WHERE user_id=?', userId)
  run('INSERT INTO password_resets (token_hash,user_id,expires_at) VALUES (?,?,?)', hash(token), userId, Math.floor(Date.now() / 1000) + minutes * 60)
  return token
}

export function consumeReset(token: string): number | null {
  const r = get<{ user_id: number; expires_at: number }>('SELECT user_id,expires_at FROM password_resets WHERE token_hash=?', hash(token))
  if (!r || r.expires_at < Date.now() / 1000) return null
  run('DELETE FROM password_resets WHERE user_id=?', r.user_id)
  return r.user_id
}

export const mailEnabled = () => !!(process.env.HOSTINGER_MAIL_TOKEN && process.env.HOSTINGER_MAILBOX_ID && process.env.APA_SITE_URL)

/** Sends from the site's Hostinger mailbox through the Hostinger Mail API (no mailbox password is stored). */
export async function mailReset(to: string, token: string) {
  // The link is built from APA_SITE_URL, never from the request's Host header.
  const link = `${process.env.APA_SITE_URL}/reset?token=${token}`
  const r = await fetch(`https://api.mail.hostinger.com/api/v1/mailboxes/${process.env.HOSTINGER_MAILBOX_ID}/send`, {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.HOSTINGER_MAIL_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      to: [to],
      displayName: process.env.APA_MAIL_FROM_NAME ?? 'African Prime Academy',
      subject: 'Reset your African Prime Academy password',
      text: `Hello,\n\nSomeone asked to reset the password for your African Prime Academy account. To set a new one, open this link (it works once, for one hour):\n\n${link}\n\nIf this was not you, ignore this email and your password stays the same.\n\nAfrican Prime Academy\nNeed help? Email support@africanprimeacademy.com`,
    }),
  })
  if (!r.ok) console.error('Reset email failed', r.status)
}
