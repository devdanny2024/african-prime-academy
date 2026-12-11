import fs from 'node:fs'
import path from 'node:path'
import { IMAGE_DIR } from '@/server/db'
import { IMAGE_RE, IMAGE_TYPES } from '@/server/images'

// Public: course thumbnails and instructor photos. Names are random and never reused, so they cache forever.
export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params
  if (!IMAGE_RE.test(name)) return new Response(null, { status: 404 })
  let buf: Buffer
  try { buf = fs.readFileSync(path.join(IMAGE_DIR, name)) } catch { return new Response(null, { status: 404 }) }
  return new Response(new Uint8Array(buf), { headers: { 'content-type': IMAGE_TYPES[name.split('.')[1]], 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } })
}
