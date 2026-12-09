import fs from 'node:fs'
import { run } from '@/server/db'
import { CHUNK, dirOf, MAX_BYTES, newVideoId } from '@/server/video'
import { body, handler, HttpError, int, ok, requireAdmin, str } from '@/server/http'

// Starts an upload. The file then arrives in 5 MB pieces (see ./[id]/chunk) so it survives slow connections.
export const POST = handler(async (req: Request) => {
  const a = await requireAdmin()
  const b = await body(req)
  const name = str(b.name, 200)
  if (!/\.(mp4|mov|m4v|mkv|webm|avi)$/i.test(name)) throw new HttpError(400, 'Upload an MP4, MOV, MKV, WEBM or AVI video.')
  const size = int(b.size, 1, MAX_BYTES)
  const id = newVideoId()
  fs.mkdirSync(dirOf(id), { recursive: true })
  fs.writeFileSync(`${dirOf(id)}/original.bin`, '')
  run('INSERT INTO videos (id,name,size,chunk,user_id) VALUES (?,?,?,?,?)', id, name, size, CHUNK, a.id)
  return ok({ id, chunk: CHUNK }, 201)
})
