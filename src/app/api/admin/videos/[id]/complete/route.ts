import fs from 'node:fs'
import { get, run } from '@/server/db'
import { dirOf, isVideoId, type VideoRow } from '@/server/video'
import { handler, HttpError, ok, requireAdmin } from '@/server/http'

export const POST = handler(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireAdmin()
  const { id } = await ctx.params
  const v = isVideoId(id) ? get<VideoRow>('SELECT * FROM videos WHERE id=?', id) : undefined
  if (!v || v.status !== 'uploading') throw new HttpError(404, 'This upload is not open.')
  if (v.done < Math.ceil(v.size / v.chunk) || fs.statSync(`${dirOf(id)}/original.bin`).size !== v.size) throw new HttpError(400, 'The upload is incomplete. Try again.')
  run("UPDATE videos SET status='queued' WHERE id=?", id)
  return ok({ status: 'queued' })
})
