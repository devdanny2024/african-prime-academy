import fs from 'node:fs'
import { get, run } from '@/server/db'
import { dirOf, isVideoId, type VideoRow } from '@/server/video'
import { handler, HttpError, ok, requireAdmin } from '@/server/http'

export const dynamic = 'force-dynamic'
type Ctx = { params: Promise<{ id: string }> }

export const GET = handler(async (_req: Request, ctx: Ctx) => {
  await requireAdmin()
  const { id } = await ctx.params
  const v = isVideoId(id) ? get<VideoRow>('SELECT * FROM videos WHERE id=?', id) : undefined
  if (!v) throw new HttpError(404, 'Video not found.')
  return ok({ id: v.id, name: v.name, size: v.size, done: v.done, chunk: v.chunk, status: v.status, error: v.error, duration: v.duration, height: v.height })
})

export const DELETE = handler(async (_req: Request, ctx: Ctx) => {
  await requireAdmin()
  const { id } = await ctx.params
  if (!isVideoId(id)) throw new HttpError(404, 'Video not found.')
  if (get('SELECT 1 x FROM lessons WHERE video_provider=? AND video_ref=?', 'own', id)) throw new HttpError(409, 'A lesson still uses this video.')
  fs.rmSync(dirOf(id), { recursive: true, force: true })
  run('DELETE FROM videos WHERE id=?', id)
  return ok()
})
