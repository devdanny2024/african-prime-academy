import 'server-only'
import crypto from 'node:crypto'

// Native video players do not send our login, so the app gets a short-lived signed path instead:
// /api/vt/<token>/<videoId>/master.m3u8. Playlists, segments and the key resolve under the same path.
const key = () => process.env.APA_SECRET ?? 'dev-only-secret-change-me'
const mac = (s: string) => crypto.createHmac('sha256', key()).update('vt.' + s).digest('base64url').slice(0, 32)

export function videoToken(userId: number, videoId: string, hours = 6) {
  const body = `${userId}-${videoId}-${Math.floor(Date.now() / 1000) + hours * 3600}`
  return `${body}-${mac(body)}`
}

export function readVideoToken(t: string, videoId: string): number | null {
  const m = t.match(/^(\d+)-([a-f0-9]{20})-(\d+)-([A-Za-z0-9_-]{32})$/)
  if (!m || m[2] !== videoId || Number(m[3]) < Date.now() / 1000) return null
  const body = `${m[1]}-${m[2]}-${m[3]}`
  const a = Buffer.from(m[4]), b = Buffer.from(mac(body))
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? Number(m[1]) : null
}
