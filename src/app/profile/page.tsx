'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Avatar } from '@/components/Avatar'
import { PasswordInput } from '@/components/PasswordInput'
import { api, refresh, useStore } from '@/lib/store'
import { SUPPORT_EMAIL } from '@/data/site'

/** Crop to a square and shrink in the browser, so only a small image is uploaded. */
async function shrink(file: File): Promise<string> {
  const img = await createImageBitmap(file)
  const side = Math.min(img.width, img.height)
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 256, 256)
  g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256)
  return c.toDataURL('image/jpeg', 0.84)
}

export default function Profile() {
  const s = useStore()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [msg, setMsg] = useState<{ at: string; ok: boolean; t: string } | null>(null)
  useEffect(() => {
    if (s.user) { setName(s.user.name); setPhone(s.user.phone ?? '') }
  }, [s.user])

  if (!s.ready) return null
  if (!s.user) {
    return <div className="page"><div className="page-head"><h1>My profile</h1><p>Log in to see your profile.</p><p style={{ marginTop: 18 }}><Link className="btn btn-gold btn-lg" href="/login?next=/profile">Log in</Link></p></div></div>
  }
  const save = async (at: string, data: unknown, done: string) => {
    const j = await api('/api/profile', 'PATCH', data)
    setMsg({ at, ok: !j.error, t: j.error ?? done })
    if (!j.error) await refresh()
    return !j.error
  }
  const note = (at: string) => msg?.at === at && <p className={`verify-res${msg.ok ? '' : ' bad'}`} role="status">{msg.t}</p>

  return (
    <div className="page">
      <div className="page-head"><h1>My profile</h1><p>Your name and photo appear beside your comments and reviews.</p></div>
      <div className="profile">
        <section className="form">
          <h2>Photo</h2>
          <div className="photo-row">
            <Avatar name={s.user.name} src={s.user.avatar} size={96} />
            <label className="btn btn-ghost">
              {s.user.avatar ? 'Change photo' : 'Upload photo'}
              <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (!f) return
                try { await save('photo', { avatar: await shrink(f) }, 'Photo updated.') } catch { setMsg({ at: 'photo', ok: false, t: 'That file is not a photo we can read. Try a JPG or PNG.' }) }
              }} />
            </label>
            {s.user.avatar && <button className="link-btn" onClick={() => void save('photo', { avatar: null }, 'Photo removed.')}>Remove</button>}
          </div>
          {note('photo')}
        </section>

        <form className="form" onSubmit={(e) => { e.preventDefault(); void save('details', { name, phone }, 'Profile saved.') }}>
          <h2>Details</h2>
          <label>Full name<input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
          <p className="hint">Certificates already issued keep the name they were issued with.</p>
          <label>Phone number (optional)<input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" /></label>
          <label>Email<input value={s.user.email} readOnly disabled /></label>
          <p className="hint">To change your email, contact {SUPPORT_EMAIL}.</p>
          {note('details')}
          <button className="btn btn-gold">Save changes</button>
        </form>

        <form className="form" onSubmit={async (e) => {
          e.preventDefault()
          if (next !== again) return setMsg({ at: 'pw', ok: false, t: 'The two new passwords do not match.' })
          if (await save('pw', { currentPassword: cur, newPassword: next }, 'Password changed.')) { setCur(''); setNext(''); setAgain('') }
        }}>
          <h2>Password</h2>
          <PasswordInput label="Current password" value={cur} onChange={setCur} autoComplete="current-password" />
          <PasswordInput label="New password" value={next} onChange={setNext} autoComplete="new-password" minLength={8} />
          <PasswordInput label="Re-enter new password" value={again} onChange={setAgain} autoComplete="new-password" minLength={8} />
          {note('pw')}
          <button className="btn btn-ink">Change password</button>
        </form>
      </div>
    </div>
  )
}
