import 'server-only'
import crypto from 'node:crypto'
import { cookies, headers } from 'next/headers'
import { get } from './db'

const COOKIE = 'apa_session'
const DAYS = 90 // "Keep me logged in"

function secret(): string {
  const s = process.env.APA_SECRET
  if (s) return s
  if (process.env.NODE_ENV === 'production') throw new Error('APA_SECRET must be set in production')
  return 'dev-only-secret-change-me'
}

// The password hash is part of the signature, so changing a password signs out other devices.
const sign = (payload: string, passHash: string) => crypto.createHmac('sha256', secret()).update(`${payload}.${passHash}`).digest('base64url')

export type SessionUser = { id: number; name: string; email: string; role: 'learner' | 'admin'; avatar: string | null; phone: string }

/** Signs the user in (cookie for the website) and returns the same signed value, which the mobile app sends as a Bearer token. */
export async function startSession(userId: number, remember = true): Promise<string> {
  const seconds = remember ? DAYS * 86400 : 86400
  const payload = `${userId}.${Math.floor(Date.now() / 1000) + seconds}`
  const passHash = get<{ pass_hash: string }>('SELECT pass_hash FROM users WHERE id=?', userId)!.pass_hash
  const jar = await cookies()
  // Without maxAge the cookie ends when the browser closes
  const token = `${payload}.${sign(payload, passHash)}`
  jar.set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', ...(remember ? { maxAge: seconds } : {}) })
  return token
}

/** Mobile app sign-ins get the token in the response body; the website never does (it uses the httpOnly cookie). */
export const wantsToken = (req: Request) => req.headers.get('x-apa-app') === '1'

export async function endSession() {
  ;(await cookies()).delete(COOKIE)
}

export async function currentUser(): Promise<SessionUser | null> {
  const bearer = (await headers()).get('authorization')?.match(/^Bearer (\S+)$/)?.[1]
  const raw = (await cookies()).get(COOKIE)?.value ?? bearer
  if (!raw) return null
  return userFromToken(raw)
}

export function userFromToken(raw: string): SessionUser | null {
  const [id, exp, mac] = raw.split('.')
  if (!id || !exp || !mac || Number(exp) < Date.now() / 1000) return null
  const u = get<SessionUser & { suspended: number; pass_hash: string }>('SELECT id,name,email,role,suspended,pass_hash,avatar,phone FROM users WHERE id=?', Number(id))
  if (!u || u.suspended) return null
  const a = Buffer.from(mac), b = Buffer.from(sign(`${id}.${exp}`, u.pass_hash))
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  return { id: u.id, name: u.name, email: u.email, role: u.role, avatar: u.avatar, phone: u.phone }
}
