import 'server-only'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { IMAGE_DIR } from './db'

export const IMAGE_RE = /^[a-f0-9]{24}\.(jpg|png|webp)$/
export const IMAGE_TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }
export const MAX_IMAGE = 4 * 1024 * 1024

/** Accepts only names this server created, so a stored value can never point elsewhere. */
export function imageName(v: unknown): string | null {
  return typeof v === 'string' && IMAGE_RE.test(v) && fs.existsSync(path.join(IMAGE_DIR, v)) ? v : null
}

/** Checks the file's own bytes, not the name the browser gave it. */
function sniff(b: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'webp'
  return null
}

export function storeImage(b: Buffer): string {
  const ext = sniff(b)
  if (!ext) throw new Error('Upload a JPG, PNG or WEBP image.')
  fs.mkdirSync(IMAGE_DIR, { recursive: true })
  const name = `${crypto.randomBytes(12).toString('hex')}.${ext}`
  fs.writeFileSync(path.join(IMAGE_DIR, name), b)
  return name
}
