import 'server-only'
import { NextResponse } from 'next/server'
import { currentUser, type SessionUser } from './auth'

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export const ok = (data: unknown = { ok: true }, status = 200) => NextResponse.json(data, { status })

export async function requireUser(): Promise<SessionUser> {
  const u = await currentUser()
  if (!u) throw new HttpError(401, 'Please log in.')
  return u
}
export async function requireAdmin(): Promise<SessionUser> {
  const u = await requireUser()
  if (u.role !== 'admin') throw new HttpError(403, 'Admins only.')
  return u
}

export async function body<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T
  } catch {
    throw new HttpError(400, 'Send a JSON body.')
  }
}

/** Wrap a handler so thrown HttpErrors become clean JSON errors. */
export function handler<A extends unknown[]>(fn: (...a: A) => Promise<Response>) {
  return async (...a: A): Promise<Response> => {
    try {
      return await fn(...a)
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status })
      console.error(e)
      return NextResponse.json({ error: 'Something went wrong on our side. Try again.' }, { status: 500 })
    }
  }
}

export const str = (v: unknown, max = 500): string => {
  if (typeof v !== 'string' || !v.trim()) throw new HttpError(400, 'A required text field is missing.')
  return v.trim().slice(0, max)
}
export const int = (v: unknown, min = 0, max = 1e9): number => {
  const n = Number(v)
  if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, 'A number field is invalid.')
  return n
}

// Tiny in-memory rate limiter for auth endpoints (per process; swap for Redis when you scale out)
const hits = new Map<string, number[]>()
export function limit(key: string, max: number, windowMs: number) {
  const now = Date.now()
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (arr.length >= max) throw new HttpError(429, 'Too many attempts. Wait a few minutes and try again.')
  arr.push(now)
  hits.set(key, arr)
}
