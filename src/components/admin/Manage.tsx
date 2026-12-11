'use client'
import { useState } from 'react'
import { ImageUpload } from './ImageUpload'
import { PageHead, naira, send, useAdmin } from './AdminShell'
import type { Bundle, Course, Instructor } from '@/data/courses'

type B = Bundle & { published: boolean }
export function BundlesManager() {
  const { data, err, reload } = useAdmin<{ bundles: B[] }>('/api/admin/bundles')
  const courses = useAdmin<{ courses: Course[] }>('/api/admin/courses').data?.courses ?? []
  const [edit, setEdit] = useState<(Partial<B> & { isNew?: boolean }) | null>(null)
  const [msg, setMsg] = useState('')
  if (err) return <p className="adm-err">{err}</p>
  if (!data) return <p className="adm-muted">Loading…</p>
  const save = async () => {
    if (!edit) return
    const body = { title: edit.title, blurb: edit.blurb, price: Number(edit.price), courses: edit.courses ?? [], published: edit.published !== false }
    const j = edit.isNew ? await send('/api/admin/bundles', 'POST', body) : await send(`/api/admin/bundles/${edit.slug}`, 'PUT', body)
    if (j.error) return setMsg(j.error)
    setMsg(''); setEdit(null); void reload()
  }
  return (
    <>
      <PageHead title="Bundles" sub="Sell several courses for one price. Buyers get lifetime access to every course inside."><button className="btn btn-gold" onClick={() => setEdit({ isNew: true, courses: [], published: true })}>New bundle</button></PageHead>
      {edit && (
        <section className="adm-card adm-form">
          <h2>{edit.isNew ? 'New bundle' : 'Edit bundle'}</h2>
          <label>Title<input value={edit.title ?? ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></label>
          <label>Short description<input value={edit.blurb ?? ''} onChange={(e) => setEdit({ ...edit, blurb: e.target.value })} /></label>
          <label>Bundle price (₦)<input type="number" min={0} value={edit.price ?? ''} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} /></label>
          <fieldset><legend>Courses in the bundle (pick at least two)</legend>
            {courses.map((c) => (
              <label key={c.slug} className="adm-check"><input type="checkbox" checked={(edit.courses ?? []).includes(c.slug)} onChange={(e) => setEdit({ ...edit, courses: e.target.checked ? [...(edit.courses ?? []), c.slug] : (edit.courses ?? []).filter((x) => x !== c.slug) })} />{c.title} <small>{naira(c.price)}</small></label>
            ))}
          </fieldset>
          <label className="adm-check"><input type="checkbox" checked={edit.published !== false} onChange={(e) => setEdit({ ...edit, published: e.target.checked })} />Show on the website</label>
          {msg && <p className="adm-err">{msg}</p>}
          <div className="adm-row"><button className="btn btn-gold" onClick={save}>Save bundle</button><button className="btn btn-ghost" onClick={() => setEdit(null)}>Cancel</button></div>
        </section>
      )}
      <table className="adm-table">
        <thead><tr><th>Bundle</th><th>Courses</th><th>Price</th><th>Status</th><th /></tr></thead>
        <tbody>
          {data.bundles.map((b) => (
            <tr key={b.slug}><td><strong>{b.title}</strong></td><td>{b.courses.length}</td><td>{naira(b.price)}</td><td><span className={`adm-pill ${b.published ? 'on' : ''}`}>{b.published ? 'Live' : 'Hidden'}</span></td>
              <td className="adm-actions"><button onClick={() => setEdit(b)}>Edit</button><button onClick={async () => { if (confirm(`Delete “${b.title}”? People who already bought it keep their courses.`)) { await send(`/api/admin/bundles/${b.slug}`, 'DELETE'); void reload() } }}>Delete</button></td></tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export function InstructorsManager() {
  const { data, err, reload } = useAdmin<{ instructors: Instructor[] }>('/api/admin/instructors')
  const [edit, setEdit] = useState<(Partial<Instructor> & { isNew?: boolean }) | null>(null)
  const [msg, setMsg] = useState('')
  if (err) return <p className="adm-err">{err}</p>
  if (!data) return <p className="adm-muted">Loading…</p>
  const save = async () => {
    if (!edit) return
    const body = { name: edit.name, title: edit.title, country: edit.country, bio: edit.bio, photo: edit.photo ?? null }
    const j = edit.isNew ? await send('/api/admin/instructors', 'POST', body) : await send(`/api/admin/instructors/${edit.id}`, 'PUT', body)
    if (j.error) return setMsg(j.error)
    setMsg(''); setEdit(null); void reload()
  }
  return (
    <>
      <PageHead title="Instructors" sub="The people who teach on the academy."><button className="btn btn-gold" onClick={() => setEdit({ isNew: true })}>New instructor</button></PageHead>
      {edit && (
        <section className="adm-card adm-form">
          <h2>{edit.isNew ? 'New instructor' : 'Edit instructor'}</h2>
          <div className="adm-field"><span>Profile photo</span><ImageUpload round value={edit.photo} onChange={(v) => setEdit({ ...edit, photo: v })} hint="Square, at least 400 × 400. JPG, PNG or WEBP under 4 MB." /></div>
          <label>Full name<input value={edit.name ?? ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></label>
          <label>Professional title<input value={edit.title ?? ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></label>
          <label>Country<input value={edit.country ?? ''} onChange={(e) => setEdit({ ...edit, country: e.target.value })} /></label>
          <label>Bio<textarea rows={4} value={edit.bio ?? ''} onChange={(e) => setEdit({ ...edit, bio: e.target.value })} /></label>
          {msg && <p className="adm-err">{msg}</p>}
          <div className="adm-row"><button className="btn btn-gold" onClick={save}>Save instructor</button><button className="btn btn-ghost" onClick={() => setEdit(null)}>Cancel</button></div>
        </section>
      )}
      <table className="adm-table">
        <thead><tr><th>Name</th><th>Title</th><th>Country</th><th /></tr></thead>
        <tbody>
          {data.instructors.map((i) => (
            <tr key={i.id}><td><strong>{i.name}</strong></td><td>{i.title}</td><td>{i.country}</td>
              <td className="adm-actions"><button onClick={() => setEdit(i)}>Edit</button><button onClick={async () => { if (!confirm(`Delete ${i.name}?`)) return; const j = await send(`/api/admin/instructors/${i.id}`, 'DELETE'); setMsg(j.error ?? ''); void reload() }}>Delete</button></td></tr>
          ))}
        </tbody>
      </table>
      {msg && !edit && <p className="adm-err">{msg}</p>}
    </>
  )
}

export function Settings({ integrations }: { integrations: { name: string; on: boolean; hint: string }[] }) {
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  const [msg, setMsg] = useState('')
  return (
    <>
      <PageHead title="Settings" sub="Account security and the services the academy depends on." />
      <section className="adm-card">
        <h2>Integrations</h2>
        <ul className="adm-list">
          {integrations.map((i) => <li key={i.name}><span><strong>{i.name}</strong><br /><small>{i.hint}</small></span><span className={`adm-pill ${i.on ? 'on' : ''}`}>{i.on ? 'Connected' : 'Not set'}</span></li>)}
        </ul>
      </section>
      <section className="adm-card adm-form" style={{ marginTop: 18 }}>
        <h2>Change your password</h2>
        <label>Current password<input type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></label>
        <label>New password (10+ characters)<input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /></label>
        {msg && <p className={msg.startsWith('Password') ? 'adm-ok' : 'adm-err'}>{msg}</p>}
        <div className="adm-row"><button className="btn btn-gold" onClick={async () => { const j = await send('/api/admin/password', 'POST', { current: cur, next }); setMsg(j.error ?? 'Password changed.'); if (!j.error) { setCur(''); setNext('') } }}>Change password</button></div>
      </section>
    </>
  )
}
