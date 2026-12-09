import { get, run } from '@/server/db'
import { startSession } from '@/server/auth'
import { checkPassword, hashPassword } from '@/server/password'
import { body, handler, HttpError, ok, requireAdmin, str } from '@/server/http'

export const POST = handler(async (req: Request) => {
  const a = await requireAdmin()
  const b = await body(req)
  const row = get<{ pass_hash: string }>('SELECT pass_hash FROM users WHERE id=?', a.id)!
  if (!checkPassword(str(b.current, 200), row.pass_hash)) throw new HttpError(400, 'Your current password is wrong.')
  const next = str(b.next, 200)
  if (next.length < 10) throw new HttpError(400, 'Use at least 10 characters for an admin password.')
  run('UPDATE users SET pass_hash=? WHERE id=?', hashPassword(next), a.id)
  await startSession(a.id)
  return ok()
})
