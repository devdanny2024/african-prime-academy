'use client'
import Link from 'next/link'
import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { PasswordInput } from '@/components/PasswordInput'
import { GoogleButton } from '@/components/GoogleButton'
import { api, refresh } from '@/lib/store'

function Form() {
  const sp = useSearchParams()
  const router = useRouter()
  const signup = sp.get('mode') === 'signup'
  const next = sp.get('next')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [again, setAgain] = useState('')
  const [remember, setRemember] = useState(true)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (signup && password !== again) return setErr('The two passwords do not match.')
    setBusy(true)
    setErr('')
    const j = await api<{ user?: { role: string } }>(signup ? '/api/auth/signup' : '/api/auth/login', 'POST', { name, email, password, remember })
    setBusy(false)
    if (j.error || !j.user) return setErr(j.error ?? 'Could not sign you in.')
    await refresh()
    router.push(next && next.startsWith('/') && !next.startsWith('//') ? next : j.user.role === 'admin' ? '/admin' : '/dashboard')
  }

  const google = async (credential: string) => {
    setBusy(true); setErr('')
    const j = await api<{ user?: { role: string } }>('/api/auth/google', 'POST', { credential, remember })
    setBusy(false)
    if (j.error || !j.user) return setErr(j.error ?? 'Could not sign you in with Google.')
    await refresh()
    router.push(next && next.startsWith('/') && !next.startsWith('//') ? next : j.user.role === 'admin' ? '/admin' : '/dashboard')
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
        <p>{signup ? 'Use your full name. It appears on your certificates.' : 'Log in to pick up where you stopped.'}</p>
      </div>
      <form className="form" style={{ marginTop: 16 }} onSubmit={submit}>
        <GoogleButton signup={signup} onCredential={(c) => void google(c)} />
        {signup && <label>Full name<input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>}
        <label>Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        <PasswordInput label="Password" value={password} onChange={setPassword} autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : undefined} />
        {signup && <PasswordInput label="Re-enter password" value={again} onChange={setAgain} autoComplete="new-password" minLength={8} />}
        <div className="form-row">
          <label className="check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Keep me logged in</label>
          {!signup && <Link className="link-btn" href="/forgot">Forgot password?</Link>}
        </div>
        {err && <p className="verify-res bad" role="alert">{err}</p>}
        <button className="btn btn-gold btn-lg" disabled={busy}>{busy ? 'One moment…' : signup ? 'Sign up' : 'Log in'}</button>
        <a className="link-btn" href={signup ? `/login${next ? `?next=${encodeURIComponent(next)}` : ''}` : `/login?mode=signup${next ? `&next=${encodeURIComponent(next)}` : ''}`}>{signup ? 'I already have an account' : 'Create an account'}</a>
      </form>
    </div>
  )
}

export default function Login() {
  return <Suspense fallback={null}><Form /></Suspense>
}
