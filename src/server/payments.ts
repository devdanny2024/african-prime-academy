import 'server-only'
import crypto from 'node:crypto'
import { all, get, run } from './db'
import { enroll, getBundles } from './queries'

type PaymentRow = { reference: string; user_id: number; target_type: 'course' | 'bundle'; target_slug: string; amount: number; status: string }

export const paystackEnabled = () => !!process.env.PAYSTACK_SECRET_KEY
export const demoPaymentsAllowed = () => process.env.APA_DEMO_PAYMENTS === '1' || (process.env.NODE_ENV !== 'production' && !paystackEnabled())

export const newReference = () => 'APA_' + crypto.randomBytes(9).toString('hex')

/** Grants access for a successful payment. Safe to call twice (webhook and redirect both call it). */
export function fulfil(reference: string, paidKobo?: number): boolean {
  const p = get<PaymentRow>('SELECT * FROM payments WHERE reference=?', reference)
  if (!p) return false
  if (paidKobo !== undefined && paidKobo < p.amount * 100) return false // underpaid
  if (p.status !== 'success') run("UPDATE payments SET status='success' WHERE reference=?", reference)
  const slugs = p.target_type === 'course' ? [p.target_slug] : (getBundles({ admin: true }).find((b) => b.slug === p.target_slug)?.courses ?? [])
  enroll(p.user_id, slugs, p.target_type === 'bundle' ? 'bundle' : 'purchase', Math.round(p.amount / Math.max(1, slugs.length)), reference)
  return true
}

/**
 * Safety net for learners who paid but never came back through the verify link (closed the tab, lost signal).
 * Asks Paystack about this user's pending payments from the last 3 days and enrols them if paid.
 */
export async function settlePending(userId: number) {
  if (!paystackEnabled()) return
  const pending = all<{ reference: string }>("SELECT reference FROM payments WHERE user_id=? AND status='pending' AND created_at > datetime('now','-3 days') ORDER BY created_at DESC LIMIT 5", userId)
  for (const p of pending) {
    try {
      const r = await paystack<{ data: { status: string; amount: number } }>(`/transaction/verify/${encodeURIComponent(p.reference)}`)
      if (r.data.status === 'success') fulfil(p.reference, r.data.amount)
      else if (r.data.status === 'failed' || r.data.status === 'abandoned') run('UPDATE payments SET status=? WHERE reference=? AND status=?', r.data.status, p.reference, 'pending')
    } catch {}
  }
}

export async function paystack<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch('https://api.paystack.co' + path, { ...init, headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, 'Content-Type': 'application/json', ...(init?.headers ?? {}) } })
  const j = (await r.json()) as T & { status?: boolean; message?: string }
  if (!r.ok || j.status === false) throw new Error(j.message ?? 'Paystack error')
  return j
}
