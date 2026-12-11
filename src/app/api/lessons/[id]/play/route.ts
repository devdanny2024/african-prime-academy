import crypto from 'node:crypto'
import { get } from '@/server/db'
import { isEnrolled } from '@/server/queries'
import { videoToken } from '@/server/videoToken'
import { handler, HttpError, ok, requireUser } from '@/server/http'

export const dynamic = 'force-dynamic'

/**
 * Returns playback info only to enrolled learners (or admins).
 * Provider "own": our own server. Encrypted HLS served by /api/video, only to learners who own the course.
 * Provider "bunny": signed iframe URL that expires in 4 hours (set BUNNY_LIBRARY_ID and BUNNY_TOKEN_KEY).
 * Provider "none": no video uploaded yet, the player shows a placeholder.
 */
export const GET = handler(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const u = await requireUser()
  const { id } = await ctx.params
  const l = get<{ video_provider: string; video_ref: string; course_slug: string }>('SELECT l.video_provider,l.video_ref,m.course_slug FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=?', id)
  if (!l) throw new HttpError(404, 'Lesson not found.')
  if (u.role !== 'admin' && !isEnrolled(u.id, l.course_slug)) throw new HttpError(403, 'Enrol in this course to watch.')
  if (l.video_provider === 'bunny' && l.video_ref) {
    const lib = process.env.BUNNY_LIBRARY_ID, key = process.env.BUNNY_TOKEN_KEY
    if (!lib || !key) throw new HttpError(503, 'Video hosting is not configured yet.')
    const expires = Math.floor(Date.now() / 1000) + 4 * 3600
    const token = crypto.createHash('sha256').update(key + l.video_ref + expires).digest('hex')
    return ok({ provider: 'bunny', url: `https://iframe.mediadelivery.net/embed/${lib}/${l.video_ref}?token=${token}&expires=${expires}&preload=false` })
  }
  if (l.video_provider === 'own' && l.video_ref) {
    const v = get<{ status: string }>('SELECT status FROM videos WHERE id=?', l.video_ref)
    if (v?.status !== 'ready') return ok({ provider: 'none', url: null, note: 'This video is still being prepared.' })
    // The app's native player cannot send the login, so it gets a signed path that works for 6 hours.
    return ok({ provider: 'own', url: `/api/video/${l.video_ref}/master.m3u8`, appUrl: `/api/vt/${videoToken(u.id, l.video_ref)}/${l.video_ref}/master.m3u8` })
  }
  if (l.video_provider === 'embed' && l.video_ref.startsWith('https://')) return ok({ provider: 'embed', url: l.video_ref })
  return ok({ provider: 'none', url: null })
})
