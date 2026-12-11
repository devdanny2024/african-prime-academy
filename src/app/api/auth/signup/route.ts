import { get, run } from '@/server/db'
import { startSession, wantsToken } from '@/server/auth'
import { hashPassword } from '@/server/password'
import { body, handler, HttpError, limit, ok, str } from '@/server/http'

export const POST = handler(async (req: Request) => {
  limit('signup:' + (req.headers.get('x-forwarded-for') ?? 'local'), 10, 15 * 60_000)
  const b = await body(req)
  const name = str(b.name, 80)
  const email = str(b.email, 200).toLowerCase()
  const password = str(b.password, 200)
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.')
  if (password.length < 8) throw new HttpError(400, 'Use a password with at least 8 characters.')
  if (get('SELECT 1 x FROM users WHERE email=?', email)) throw new HttpError(409, 'An account with this email already exists. Log in instead.')
  const r = run("INSERT INTO users (name,email,pass_hash,role) VALUES (?,?,?,'learner')", name, email, hashPassword(password))
  const token = await startSession(Number(r.lastInsertRowid), b.remember !== false)
  return ok({ user: { id: Number(r.lastInsertRowid), name, email, role: 'learner' }, ...(wantsToken(req) ? { token } : {}) }, 201)
})
