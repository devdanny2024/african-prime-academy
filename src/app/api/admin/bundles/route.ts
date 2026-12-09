import { run, tx } from '@/server/db'
import { getBundles, audit } from '@/server/queries'
import { slugify } from '@/server/courseSave'
import { body, handler, HttpError, int, ok, requireAdmin, str } from '@/server/http'

export const dynamic = 'force-dynamic'
export const GET = handler(async () => {
  await requireAdmin()
  return ok({ bundles: getBundles({ admin: true }) })
})
export const POST = handler(async (req: Request) => {
  const a = await requireAdmin()
  const b = await body<{ title: string; blurb: string; price: number; courses: string[]; published?: boolean }>(req)
  const slug = slugify(str(b.title, 100))
  if (!Array.isArray(b.courses) || b.courses.length < 2) throw new HttpError(400, 'A bundle needs at least two courses.')
  tx(() => {
    run('INSERT INTO bundles VALUES (?,?,?,?,?)', slug, str(b.title, 100), str(b.blurb, 300), int(b.price, 0, 10_000_000), b.published === false ? 0 : 1)
    b.courses.forEach((c, i) => run('INSERT INTO bundle_courses VALUES (?,?,?)', slug, c, i))
  })
  audit(a.id, 'bundle.create', { slug })
  return ok({ slug }, 201)
})
