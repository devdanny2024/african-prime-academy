import { benefits } from '@/data/site'
import { getCourse, getInstructor, reviewsOf } from '@/server/queries'
import { handler, HttpError, ok } from '@/server/http'

export const dynamic = 'force-dynamic'

/** One published course with its instructor and reviews, for the mobile app. */
export const GET = handler(async (_req: Request, ctx: { params: Promise<{ slug: string }> }) => {
  const c = getCourse((await ctx.params).slug)
  if (!c) throw new HttpError(404, 'Course not found.')
  return ok({ course: c, instructor: getInstructor(c.instructor) ?? null, reviews: reviewsOf(c.slug), benefits })
})
