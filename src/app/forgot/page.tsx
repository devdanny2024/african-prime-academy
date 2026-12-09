'use client'
import Link from 'next/link'
import { useState } from 'react'
import { api } from '@/lib/store'
import { SUPPORT_EMAIL, WHATSAPP_URL } from '@/data/site'

export default function Forgot() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState<{ emailed: boolean } | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <div className="page">
      <div className="page-head">
        <h1>Forgot your password?</h1>
        <p>Enter the email you signed up with and we will help you set a new one.</p>
      </div>
      {done ? (
        <div className="verify-res" role="status">
          {done.emailed ? (
            <><strong>Check your email</strong><span>If an account exists for {email}, a link to set a new password is on its way. It works for one hour.</span></>
          ) : (
            <><strong>Contact support to reset it</strong><span>Reset emails are not switched on yet. Email <a href={`mailto:${SUPPORT_EMAIL}`}><u>{SUPPORT_EMAIL}</u></a> or <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><u>message us on WhatsApp</u></a> from your account, and we will send you a reset link.</span></>
          )}
          <Link href="/login" className="link-btn" style={{ justifySelf: 'start' }}>Back to log in</Link>
        </div>
      ) : (
        <form className="form" style={{ marginTop: 16 }} onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true); setErr('')
          const j = await api<{ emailed: boolean }>('/api/auth/forgot', 'POST', { email })
          setBusy(false)
          if (j.error) return setErr(j.error)
          setDone({ emailed: j.emailed })
        }}>
          <label>Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
          {err && <p className="verify-res bad" role="alert">{err}</p>}
          <button className="btn btn-gold btn-lg" disabled={busy}>{busy ? 'One moment…' : 'Reset password'}</button>
          <Link href="/login" className="link-btn">Back to log in</Link>
        </form>
      )}
    </div>
  )
}
