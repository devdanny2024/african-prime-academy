import { get } from '@/server/db'
import { startSession, wantsToken } from '@/server/auth'
import { checkPassword } from '@/server/password'
import { body, handler, HttpError, limit, ok, str } from '@/server/http'

export const POST = handler(async (req: Request) => {
  const b = await body(req)
  const email = str(b.email, 200).toLowerCase()
  limit('login:' + email, 8, 15 * 60_000)
  const u = get<{ id: number; name: string; email: string; role: string; pass_hash: string; suspended: number }>('SELECT * FROM users WHERE email=?', email)
  if (!u || !checkPassword(str(b.password, 200), u.pass_hash)) throw new HttpError(401, 'Email or password is wrong.')
  if (u.suspended) throw new HttpError(403, 'This account is suspended. Contact support.')
  const token = await startSession(u.id, b.remember !== false)
  return ok({ user: { id: u.id, name: u.name, email: u.email, role: u.role }, ...(wantsToken(req) ? { token } : {}) })
})
