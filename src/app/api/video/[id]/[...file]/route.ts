import fs from 'node:fs'
import { Readable } from 'node:stream'
import { get } from '@/server/db'
import { canWatch, dirOf, isPublicIntro, isVideoId } from '@/server/video'
import { currentUser } from '@/server/auth'

export const dynamic = 'force-dynamic'

const TYPES: Record<string, string> = { m3u8: 'application/vnd.apple.mpegurl', ts: 'video/mp2t' }
const deny = (status: number) => new Response(null, { status, headers: { 'cache-control': 'no-store' } })

/**
 * Protected streaming. Playlists, encrypted segments and the decryption key are all served here,
 * and only to a logged-in learner who owns a course that uses the video (or an admin).
 */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string; file: string[] }> }) {
  const { id, file } = await ctx.params
  const name = (file ?? []).join('/')
  if (!isVideoId(id) || !/^(key|[A-Za-z0-9_]+\.(m3u8|ts))$/.test(name)) return deny(404)
  const u = await currentUser()
  // Course intro videos are a free preview for everyone; lessons need a login and the course.
  if (!isPublicIntro(id)) {
    if (!u) return deny(401)
    if (!canWatch(u.id, u.role, id)) return deny(403)
  }
  if (get<{ status: string }>('SELECT status FROM videos WHERE id=?', id)?.status !== 'ready') return deny(404)

  const p = name === 'key' ? `${dirOf(id)}/key.bin` : `${dirOf(id)}/hls/${name}`
  let size: number
  try { size = fs.statSync(p).size } catch { return deny(404) }
  const ext = name.split('.')[1]
  return new Response(Readable.toWeb(fs.createReadStream(p)) as ReadableStream, {
    headers: {
      'content-type': TYPES[ext] ?? 'application/octet-stream',
      'content-length': String(size),
      'cache-control': ext === 'ts' ? 'private, max-age=600' : 'private, no-store',
      'x-content-type-options': 'nosniff',
      'content-disposition': 'inline',
    },
  })
}
