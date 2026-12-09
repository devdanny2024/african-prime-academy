import { get, run } from '@/server/db'
import { audit, enroll, getCourse } from '@/server/queries'
import { createReset } from '@/server/reset'
import { body, handler, HttpError, int, ok, requireAdmin, str } from '@/server/http'

type Ctx = { params: Promise<{ id: string }> }
export const PATCH = handler(async (req: Request, ctx: Ctx) => {
  const a = await requireAdmin()
  const id = int((await ctx.params).id)
  const u = get<{ role: string }>('SELECT role FROM users WHERE id=?', id)
  if (!u) throw new HttpError(404, 'User not found.')
  const b = await body(req)
  if (id === a.id && (b.suspended || b.role === 'learner')) throw new HttpError(400, 'You cannot lock yourself out.')
  if (typeof b.suspended === 'boolean') run('UPDATE users SET suspended=? WHERE id=?', b.suspended ? 1 : 0, id)
  if (b.role === 'admin' || b.role === 'learner') run('UPDATE users SET role=? WHERE id=?', b.role, id)
  audit(a.id, 'user.update', { id, ...b })
  return ok()
})
// Grant free access to a course (support, scholarships, instructors' own courses)
export const POST = handler(async (req: Request, ctx: Ctx) => {
  const a = await requireAdmin()
  const id = int((await ctx.params).id)
  const b = await body(req)
  if (b.reset) {
    const u = get<{ role: string }>('SELECT role FROM users WHERE id=?', id)
    if (!u) throw new HttpError(404, 'User not found.')
    if (u.role === 'admin' && id !== a.id) throw new HttpError(403, 'Another admin has to reset their own password.')
    audit(a.id, 'user.reset-link', { id })
    return ok({ path: `/reset?token=${createReset(id, 24 * 60)}` })
  }
  const slug = str(b.slug, 120)
  if (!getCourse(slug, { admin: true })) throw new HttpError(404, 'Course not found.')
  enroll(id, [slug], 'admin-grant', 0, null)
  audit(a.id, 'user.grant', { id, slug })
  return ok()
})
