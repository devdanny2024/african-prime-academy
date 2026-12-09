import { get, run } from '@/server/db'
import { audit, getCourse } from '@/server/queries'
import { saveCourse } from '@/server/courseSave'
import { body, handler, HttpError, ok, requireAdmin } from '@/server/http'

export const dynamic = 'force-dynamic'
type Ctx = { params: Promise<{ slug: string }> }

export const GET = handler(async (_r: Request, ctx: Ctx) => {
  await requireAdmin()
  const c = getCourse((await ctx.params).slug, { admin: true })
  if (!c) throw new HttpError(404, 'Course not found.')
  return ok({ course: c })
})

export const PUT = handler(async (req: Request, ctx: Ctx) => {
  const a = await requireAdmin()
  const { slug } = await ctx.params
  if (!getCourse(slug, { admin: true })) throw new HttpError(404, 'Course not found.')
  saveCourse(await body(req), slug)
  audit(a.id, 'course.update', { slug })
  return ok({ course: getCourse(slug, { admin: true }) })
})

export const DELETE = handler(async (_r: Request, ctx: Ctx) => {
  const a = await requireAdmin()
  const { slug } = await ctx.params
  const c = getCourse(slug, { admin: true })
  if (!c) throw new HttpError(404, 'Course not found.')
  if (get<{ n: number }>('SELECT COUNT(*) n FROM enrollments WHERE course_slug=?', slug)!.n > 0) throw new HttpError(409, 'Learners own this course, so it cannot be deleted. Unpublish it instead.')
  run('DELETE FROM courses WHERE slug=?', slug)
  audit(a.id, 'course.delete', { slug })
  return ok()
})
