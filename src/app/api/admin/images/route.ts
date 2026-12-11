import { MAX_IMAGE, storeImage } from '@/server/images'
import { handler, HttpError, ok, requireAdmin } from '@/server/http'

// POST raw image bytes. Returns the stored name to save on a course (thumbnail) or instructor (photo).
export const POST = handler(async (req: Request) => {
  await requireAdmin()
  const buf = Buffer.from(await req.arrayBuffer())
  if (!buf.length) throw new HttpError(400, 'Choose an image.')
  if (buf.length > MAX_IMAGE) throw new HttpError(413, 'Images must be under 4 MB.')
  try { return ok({ name: storeImage(buf) }, 201) } catch (e) { throw new HttpError(400, (e as Error).message) }
})
