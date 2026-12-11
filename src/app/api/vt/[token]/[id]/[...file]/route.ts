import fs from 'node:fs'
import { Readable } from 'node:stream'
import { get } from '@/server/db'
import { canWatch, dirOf, isVideoId } from '@/server/video'
import { readVideoToken } from '@/server/videoToken'

export const dynamic = 'force-dynamic'
const deny = (status: number) => new Response(null, { status, headers: { 'cache-control': 'no-store' } })

/** Same protected stream as /api/video, authorised by a signed path token (for the mobile app's native player). */
export async function GET(_req: Request, ctx: { params: Promise<{ token: string; id: string; file: string[] }> }) {
  const { token, id, file } = await ctx.params
  const name = (file ?? []).join('/')
  if (!isVideoId(id) || !/^(key|[A-Za-z0-9_]+\.(m3u8|ts))$/.test(name)) return deny(404)
  const userId = readVideoToken(token, id)
  if (userId === null) return deny(401)
  const u = get<{ id: number; role: string; suspended: number }>('SELECT id,role,suspended FROM users WHERE id=?', userId)
  if (!u || u.suspended || !canWatch(u.id, u.role, id)) return deny(403)
  if (get<{ status: string }>('SELECT status FROM videos WHERE id=?', id)?.status !== 'ready') return deny(404)

  if (name.endsWith('.m3u8')) {
    // The key address in the playlist points at the cookie route; make it relative so it stays under this token.
    const text = fs.readFileSync(`${dirOf(id)}/hls/${name}`, 'utf8').replaceAll(`/api/video/${id}/key`, 'key')
    return new Response(text, { headers: { 'content-type': 'application/vnd.apple.mpegurl', 'cache-control': 'private, no-store' } })
  }
  const p = name === 'key' ? `${dirOf(id)}/key.bin` : `${dirOf(id)}/hls/${name}`
  let size: number
  try { size = fs.statSync(p).size } catch { return deny(404) }
  return new Response(Readable.toWeb(fs.createReadStream(p)) as ReadableStream, {
    headers: { 'content-type': name === 'key' ? 'application/octet-stream' : 'video/mp2t', 'content-length': String(size), 'cache-control': name === 'key' ? 'private, no-store' : 'private, max-age=600' },
  })
}
