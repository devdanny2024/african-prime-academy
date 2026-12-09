import { get, run } from '@/server/db'
import { startSession } from '@/server/auth'
import { checkPassword, hashPassword } from '@/server/password'
import { body, handler, HttpError, limit, ok, requireUser, str } from '@/server/http'

const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/

export const PATCH = handler(async (req: Request) => {
  const u = await requireUser()
  const b = await body(req)
  if (b.name !== undefined) {
    const phone = typeof b.phone === 'string' ? b.phone.trim().slice(0, 30) : ''
    run('UPDATE users SET name=?, phone=? WHERE id=?', str(b.name, 80), phone, u.id)
  }
  if (b.avatar !== undefined) {
    const a = b.avatar === null ? null : String(b.avatar)
    if (a !== null && (a.length > 120_000 || !PHOTO.test(a))) throw new HttpError(400, 'That photo could not be used. Try a JPG or PNG.')
    run('UPDATE users SET avatar=? WHERE id=?', a, u.id)
  }
  if (b.newPassword !== undefined) {
    limit('password:' + u.id, 8, 15 * 60_000)
    const row = get<{ pass_hash: string }>('SELECT pass_hash FROM users WHERE id=?', u.id)!
    if (!checkPassword(str(b.currentPassword, 200), row.pass_hash)) throw new HttpError(400, 'Your current password is wrong.')
    const next = str(b.newPassword, 200)
    if (next.length < (u.role === 'admin' ? 10 : 8)) throw new HttpError(400, `Use at least ${u.role === 'admin' ? 10 : 8} characters.`)
    run('UPDATE users SET pass_hash=? WHERE id=?', hashPassword(next), u.id)
    await startSession(u.id) // other devices are signed out; this one stays in
  }
  return ok()
})
