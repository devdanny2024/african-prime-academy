import { run } from '@/server/db'
import { isEnrolled, reviewsOf } from '@/server/queries'
import { body, handler, HttpError, int, ok, requireUser, str } from '@/server/http'

export const POST = handler(async (req: Request, ctx: { params: Promise<{ slug: string }> }) => {
  const u = await requireUser()
  const { slug } = await ctx.params
  if (!isEnrolled(u.id, slug)) throw new HttpError(403, 'Only enrolled learners can review a course.')
  const b = await body(req)
  run('INSERT INTO reviews (course_slug,user_id,rating,text) VALUES (?,?,?,?) ON CONFLICT(course_slug,user_id) DO UPDATE SET rating=excluded.rating, text=excluded.text', slug, u.id, int(b.rating, 1, 5), str(b.text, 1000))
  return ok({ reviews: reviewsOf(slug) }, 201)
})
