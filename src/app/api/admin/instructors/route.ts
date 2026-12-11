import { imageName } from '@/server/images'
import { run } from '@/server/db'
import { getInstructors, audit } from '@/server/queries'
import { slugify } from '@/server/courseSave'
import { body, handler, ok, requireAdmin, str } from '@/server/http'

export const dynamic = 'force-dynamic'
export const GET = handler(async () => {
  await requireAdmin()
  return ok({ instructors: getInstructors() })
})
export const POST = handler(async (req: Request) => {
  const a = await requireAdmin()
  const b = await body(req)
  const id = slugify(str(b.name, 80))
  run('INSERT INTO instructors (id,name,title,country,bio,photo) VALUES (?,?,?,?,?,?)', id, str(b.name, 80), str(b.title, 120), str(b.country, 60), str(b.bio, 800), imageName(b.photo))
  audit(a.id, 'instructor.create', { id })
  return ok({ id }, 201)
})
