import { findCertificate } from '@/server/queries'
import { getCourse } from '@/server/queries'
import { handler, ok } from '@/server/http'

export const dynamic = 'force-dynamic'

export const GET = handler(async (_req: Request, ctx: { params: Promise<{ no: string }> }) => {
  const c = findCertificate(decodeURIComponent((await ctx.params).no))
  if (!c || c.revoked) return ok({ valid: false }, 404)
  return ok({ valid: true, name: c.name, course: getCourse(c.slug, { admin: true })?.title, date: c.date, score: c.score, no: c.no })
})
