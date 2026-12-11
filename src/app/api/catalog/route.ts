import { benefits } from '@/data/site'
import { getCourses, getInstructor } from '@/server/queries'
import { handler, ok } from '@/server/http'

export const dynamic = 'force-dynamic'

/** Public course list for the mobile app (published courses, no answers or video ids). */
export const GET = handler(async () => {
  const courses = getCourses().map((c) => ({ ...c, instructorPhoto: getInstructor(c.instructor)?.photo ?? null }))
  return ok({ courses, benefits })
})
