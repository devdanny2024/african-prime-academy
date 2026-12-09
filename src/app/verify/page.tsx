'use client'
import Link from 'next/link'
import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

type Res = { valid: boolean; name?: string; course?: string; date?: string; score?: number; no?: string }

function Verify() {
  const sp = useSearchParams()
  const [no, setNo] = useState(sp.get('no') ?? '')
  const [checked, setChecked] = useState<string | null>(null)
  const [res, setRes] = useState<Res | null>(null)
  const [busy, setBusy] = useState(false)

  const check = async (n: string) => {
    setBusy(true)
    setChecked(n)
    const r = await fetch(`/api/verify/${encodeURIComponent(n.trim())}`, { cache: 'no-store' })
    setRes((await r.json()) as Res)
    setBusy(false)
  }
  useEffect(() => {
    const q = sp.get('no')
    if (q) void check(q)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="page">
      <div className="page-head">
        <h1>Verify a certificate</h1>
        <p>Every certificate carries a unique number. Enter it to confirm who earned it, for which course, and when.</p>
      </div>
      <form className="form" style={{ marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); void check(no) }}>
        <label>Certificate number<input value={no} onChange={(e) => setNo(e.target.value)} placeholder="APA-2026-123456" required /></label>
        <button className="btn btn-gold btn-lg" disabled={busy}>{busy ? 'Checking…' : 'Verify'}</button>
      </form>
      {checked && res && (res.valid ? (
        <div className="verify-res" role="status">
          <strong>Valid certificate</strong>
          <span>{res.name} completed {res.course} on {new Date(res.date!).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}, with an average score of {res.score}%.</span>
          <Link href={`/certificate/${res.no}`} className="link-btn" style={{ justifySelf: 'start' }}>View certificate</Link>
        </div>
      ) : (
        <div className="verify-res bad" role="status">
          <strong>No certificate found</strong>
          <span>We could not find “{checked}”. Check the number for typing mistakes and try again.</span>
        </div>
      ))}
    </div>
  )
}

export default function VerifyPage() {
  return <Suspense fallback={null}><Verify /></Suspense>
}
