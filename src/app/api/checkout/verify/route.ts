import { NextResponse } from 'next/server'
import { get } from '@/server/db'
import { fulfil, paystack } from '@/server/payments'

export const dynamic = 'force-dynamic'

// Paystack sends the learner back here after paying. We confirm with Paystack, never trust the URL alone.
export async function GET(req: Request) {
  const url = new URL(req.url)
  const site = process.env.APA_SITE_URL ?? url.origin
  const reference = url.searchParams.get('reference') ?? url.searchParams.get('trxref') ?? ''
  const p = get<{ target_type: string; target_slug: string }>('SELECT target_type,target_slug FROM payments WHERE reference=?', reference)
  if (!p) return NextResponse.redirect(new URL('/courses?payment=unknown', site))
  try {
    const r = await paystack<{ data: { status: string; amount: number } }>(`/transaction/verify/${encodeURIComponent(reference)}`)
    if (r.data.status === 'success' && fulfil(reference, r.data.amount)) {
      return NextResponse.redirect(new URL(p.target_type === 'course' ? `/learn/${p.target_slug}` : '/dashboard', site))
    }
  } catch {}
  return NextResponse.redirect(new URL('/courses?payment=failed', site))
}
