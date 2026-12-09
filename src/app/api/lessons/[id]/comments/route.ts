import { get, run } from '@/server/db'
import { commentsOf, isEnrolled } from '@/server/queries'
import { body, handler, HttpError, ok, requireUser, str } from '@/server/http'

export const dynamic = 'force-dynamic'

export const GET = handler(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireUser()
  return ok({ comments: commentsOf((await ctx.params).id) })
})

export const POST = handler(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const u = await requireUser()
  const { id } = await ctx.params
  const l = get<{ course_slug: string }>('SELECT m.course_slug FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=?', id)
  if (!l) throw new HttpError(404, 'Lesson not found.')
  if (u.role !== 'admin' && !isEnrolled(u.id, l.course_slug)) throw new HttpError(403, 'Enrol in this course to comment.')
  run('INSERT INTO comments (lesson_id,user_id,text) VALUES (?,?,?)', id, u.id, str((await body(req)).text, 1000))
  return ok({ comments: commentsOf(id) }, 201)
})
