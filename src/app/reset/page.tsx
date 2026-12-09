'use client'
import Link from 'next/link'
import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { PasswordInput } from '@/components/PasswordInput'
import { api } from '@/lib/store'

function Form() {
  const token = useSearchParams().get('token') ?? ''
  const [password, setPassword] = useState('')
  const [again, setAgain] = useState('')
  const [err, setErr] = useState('')
  const [done, setDone] = useState(false)
  return (
    <div className="page">
      <div className="page-head"><h1>Set a new password</h1></div>
      {done ? (
        <div className="verify-res" role="status"><strong>Password changed</strong><Link href="/login" className="link-btn" style={{ justifySelf: 'start' }}>Log in with your new password</Link></div>
      ) : (
        <form className="form" style={{ marginTop: 16 }} onSubmit={async (e) => {
          e.preventDefault()
          if (password !== again) return setErr('The two passwords do not match.')
          const j = await api('/api/auth/reset', 'POST', { token, password })
          if (j.error) return setErr(j.error)
          setDone(true)
        }}>
          <PasswordInput label="New password" value={password} onChange={setPassword} autoComplete="new-password" minLength={8} />
          <PasswordInput label="Re-enter new password" value={again} onChange={setAgain} autoComplete="new-password" minLength={8} />
          {err && <p className="verify-res bad" role="alert">{err}</p>}
          <button className="btn btn-gold btn-lg">Save password</button>
        </form>
      )}
    </div>
  )
}

export default function Reset() {
  return <Suspense fallback={null}><Form /></Suspense>
}
