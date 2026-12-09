import { getCourses, audit } from '@/server/queries'
import { saveCourse } from '@/server/courseSave'
import { body, handler, ok, requireAdmin } from '@/server/http'

export const dynamic = 'force-dynamic'

export const GET = handler(async () => {
  await requireAdmin()
  return ok({ courses: getCourses({ admin: true }) })
})

export const POST = handler(async (req: Request) => {
  const a = await requireAdmin()
  const slug = saveCourse(await body(req))
  audit(a.id, 'course.create', { slug })
  return ok({ slug }, 201)
})
