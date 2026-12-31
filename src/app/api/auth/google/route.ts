import crypto from 'node:crypto'
import { get, run } from '@/server/db'
import { startSession, wantsToken } from '@/server/auth'
import { hashPassword } from '@/server/password'
import { body, handler, HttpError, limit, ok, str } from '@/server/http'

export const dynamic = 'force-dynamic'
const CLIENT_ID = () => process.env.GOOGLE_CLIENT_ID ?? ''

// The login page asks whether Google sign-in is switched on, and with which client id.
export const GET = handler(async () => ok({ clientId: CLIENT_ID() || null }))

// A password nobody knows. The owner can set one with "Forgot password".
const unknownPassword = () => hashPassword(crypto.randomBytes(24).toString('hex'))

/**
 * "Continue with Google". Google's button gives the browser a signed ID token; Google confirms it here.
 * Existing account with that email: log in. New email: create the account (no password needed).
 * If the existing account never proved it owns the address, whoever made it may not be this person,
 * so its password is replaced, which also signs out every earlier session.
 */
export const POST = handler(async (req: Request) => {
  limit('google:' + (req.headers.get('x-forwarded-for') ?? 'local'), 20, 15 * 60_000)
  if (!CLIENT_ID()) throw new HttpError(503, 'Google sign-in is not switched on yet.')
  const b = await body(req)
  const credential = str(b.credential, 4000)
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential))
  const t = (await r.json().catch(() => ({}))) as { aud?: string; iss?: string; email?: string; email_verified?: string | boolean; name?: string; exp?: string }
  const verified = t.email_verified === true || t.email_verified === 'true'
  if (!r.ok || t.aud !== CLIENT_ID() || !['accounts.google.com', 'https://accounts.google.com'].includes(t.iss ?? '') || !t.email || !verified || Number(t.exp) * 1000 < Date.now()) {
    throw new HttpError(401, 'Google could not confirm your account. Try again.')
  }
  const email = t.email.toLowerCase()
  let u = get<{ id: number; name: string; role: string; email_verified?: number }>('SELECT id,name,role,email_verified FROM users WHERE email=?', email)
  let created = false
  if (!u) {
    const name = (t.name ?? email.split('@')[0]).slice(0, 80)
    const res = run("INSERT INTO users (name,email,pass_hash,role,email_verified) VALUES (?,?,?,'learner',1)", name, email, unknownPassword())
    u = { id: Number(res.lastInsertRowid), name, role: 'learner' }
    created = true
  } else if (!u.email_verified) {
    run('UPDATE users SET pass_hash=?, email_verified=1 WHERE id=?', unknownPassword(), u.id)
    run('DELETE FROM password_resets WHERE user_id=?', u.id)
  }
  const token = await startSession(u.id, b.remember !== false)
  return ok({ user: { id: u.id, name: u.name, email, role: u.role }, created, ...(wantsToken(req) ? { token } : {}) })
})
