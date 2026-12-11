import { imageName } from '@/server/images'
import { get, run } from '@/server/db'
import { audit } from '@/server/queries'
import { body, handler, HttpError, ok, requireAdmin, str } from '@/server/http'

type Ctx = { params: Promise<{ id: string }> }
export const PUT = handler(async (req: Request, ctx: Ctx) => {
  const a = await requireAdmin()
  const { id } = await ctx.params
  const b = await body(req)
  run('UPDATE instructors SET name=?,title=?,country=?,bio=?,photo=? WHERE id=?', str(b.name, 80), str(b.title, 120), str(b.country, 60), str(b.bio, 800), imageName(b.photo), id)
  audit(a.id, 'instructor.update', { id })
  return ok()
})
export const DELETE = handler(async (_r: Request, ctx: Ctx) => {
  const a = await requireAdmin()
  const { id } = await ctx.params
  if (get('SELECT 1 x FROM courses WHERE instructor_id=?', id)) throw new HttpError(409, 'This instructor still has courses. Reassign them first.')
  run('DELETE FROM instructors WHERE id=?', id)
  audit(a.id, 'instructor.delete', { id })
  return ok()
})
