import { run, tx } from '@/server/db'
import { audit } from '@/server/queries'
import { body, handler, HttpError, int, ok, requireAdmin, str } from '@/server/http'

type Ctx = { params: Promise<{ slug: string }> }
export const PUT = handler(async (req: Request, ctx: Ctx) => {
  const a = await requireAdmin()
  const { slug } = await ctx.params
  const b = await body<{ title: string; blurb: string; price: number; courses: string[]; published?: boolean }>(req)
  if (!Array.isArray(b.courses) || b.courses.length < 2) throw new HttpError(400, 'A bundle needs at least two courses.')
  tx(() => {
    run('UPDATE bundles SET title=?,blurb=?,price=?,published=? WHERE slug=?', str(b.title, 100), str(b.blurb, 300), int(b.price, 0, 10_000_000), b.published === false ? 0 : 1, slug)
    run('DELETE FROM bundle_courses WHERE bundle_slug=?', slug)
    b.courses.forEach((c, i) => run('INSERT INTO bundle_courses VALUES (?,?,?)', slug, c, i))
  })
  audit(a.id, 'bundle.update', { slug })
  return ok()
})
export const DELETE = handler(async (_r: Request, ctx: Ctx) => {
  const a = await requireAdmin()
  const { slug } = await ctx.params
  run('DELETE FROM bundles WHERE slug=?', slug)
  audit(a.id, 'bundle.delete', { slug })
  return ok()
})
