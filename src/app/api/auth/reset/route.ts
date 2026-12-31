import { run } from '@/server/db'
import { hashPassword } from '@/server/password'
import { consumeReset } from '@/server/reset'
import { body, handler, HttpError, limit, ok, str } from '@/server/http'

export const POST = handler(async (req: Request) => {
  limit('reset:' + (req.headers.get('x-forwarded-for') ?? 'local'), 10, 15 * 60_000)
  const b = await body(req)
  const password = str(b.password, 200)
  if (password.length < 8) throw new HttpError(400, 'Use a password with at least 8 characters.')
  const userId = consumeReset(str(b.token, 100))
  if (!userId) throw new HttpError(400, 'This reset link has expired or was already used. Ask for a new one.')
  run('UPDATE users SET pass_hash=?, email_verified=1 WHERE id=?', hashPassword(password), userId)
  return ok()
})
