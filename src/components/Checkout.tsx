'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'
import { naira } from '@/data/courses'
import { api, refresh, useStore } from '@/lib/store'

export function Checkout({ type, slug, title, price, count }: { type: 'course' | 'bundle'; slug: string; title: string; price: number; count: number }) {
  const s = useStore()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const next = `/checkout/${slug}${type === 'bundle' ? '?type=bundle' : ''}`

  const pay = async () => {
    setBusy(true)
    setErr('')
    const j = await api<{ redirect?: string }>('/api/checkout', 'POST', { type, slug })
    if (j.error || !j.redirect) {
      setErr(j.error ?? 'Could not start payment.')
      setBusy(false)
      return
    }
    await refresh()
    if (j.redirect.startsWith('http')) window.location.href = j.redirect
    else router.push(j.redirect)
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>Checkout</h1>
        <p>You are enrolling in <strong>{title}</strong>{type === 'bundle' ? ` (${count} courses)` : ''}. Access lasts for life.</p>
      </div>
      <div className="form" style={{ marginTop: 16 }}>
        {!s.ready ? null : s.user ? (
          <>
            <p>Signed in as <strong>{s.user.name}</strong>. Your name appears on your certificates.</p>
            <p style={{ fontSize: 22 }}>Total <strong style={{ fontFamily: 'var(--f-display)', fontWeight: 800 }}>{naira(price)}</strong></p>
            {err && <p className="verify-res bad" role="alert">{err}</p>}
            <button className="btn btn-gold btn-lg" disabled={busy} onClick={pay}>{busy ? 'One moment…' : `Pay ${naira(price)} and start`}</button>
            <p className="note" style={{ fontSize: 14 }}>Payments run through Paystack: cards, bank transfer and USSD. While Paystack keys are not set, this runs in demo mode and takes no money.</p>
          </>
        ) : (
          <>
            <p>Create a free account or log in first, so your course and certificate stay with you.</p>
            <Link className="btn btn-gold btn-lg" href={`/login?mode=signup&next=${encodeURIComponent(next)}`}>Create account</Link>
            <Link className="btn btn-ghost" href={`/login?next=${encodeURIComponent(next)}`}>I already have an account</Link>
          </>
        )}
      </div>
    </div>
  )
}
