import { NextResponse } from 'next/server'
import { get } from '@/server/db'
import { isEnrolled } from '@/server/queries'
import { handler, HttpError, ok, requireUser } from '@/server/http'

export const dynamic = 'force-dynamic'

// The group link is never sent to the page. Enrolled learners are forwarded to it from here.
export const GET = handler(async (req: Request, ctx: { params: Promise<{ slug: string }> }) => {
  const u = await requireUser()
  const { slug } = await ctx.params
  if (u.role !== 'admin' && !isEnrolled(u.id, slug)) throw new HttpError(403, 'Enrol in this course to join its community.')
  const link = get<{ telegram: string }>('SELECT telegram FROM courses WHERE slug=?', slug)?.telegram
  if (!link) throw new HttpError(404, 'The group for this course has not been added yet.')
  if (req.headers.get('x-apa-app') === '1') return ok({ link }) // the app opens it in Telegram itself
  const res = NextResponse.redirect(link, 302)
  res.headers.set('cache-control', 'no-store')
  res.headers.set('referrer-policy', 'no-referrer')
  return res
})
