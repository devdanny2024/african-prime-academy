import fs from 'node:fs'
import { get, run } from '@/server/db'
import { dirOf, isVideoId, type VideoRow } from '@/server/video'
import { handler, HttpError, ok, requireAdmin } from '@/server/http'

type Ctx = { params: Promise<{ id: string }> }

// PUT /api/admin/videos/:id/chunk?n=0  (raw bytes). Pieces must arrive in order; re-sending the latest one is safe.
export const PUT = handler(async (req: Request, ctx: Ctx) => {
  await requireAdmin()
  const { id } = await ctx.params
  const v = isVideoId(id) ? get<VideoRow>('SELECT * FROM videos WHERE id=?', id) : undefined
  if (!v || v.status !== 'uploading') throw new HttpError(404, 'This upload is not open.')
  const n = Number(new URL(req.url).searchParams.get('n'))
  const total = Math.ceil(v.size / v.chunk)
  if (!Number.isInteger(n) || n < 0 || n >= total || n > v.done) throw new HttpError(400, `Send piece ${v.done} next.`)
  const buf = Buffer.from(await req.arrayBuffer())
  const want = n === total - 1 ? v.size - n * v.chunk : v.chunk
  if (buf.length !== want) throw new HttpError(400, 'That piece is the wrong size. Try again.')
  const fh = await fs.promises.open(`${dirOf(id)}/original.bin`, 'r+')
  try { await fh.write(buf, 0, buf.length, n * v.chunk) } finally { await fh.close() }
  if (n === v.done) run('UPDATE videos SET done=? WHERE id=?', n + 1, id)
  return ok({ done: Math.max(v.done, n + 1), total })
})
