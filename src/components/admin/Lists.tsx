'use client'
import Link from 'next/link'
import { useState } from 'react'
import { PageHead, naira, send, useAdmin, when } from './AdminShell'
import { cat, type Course } from '@/data/courses'
import { CertDesigner } from './CertDesigner'

type Stats = { learners: number; courses: number; published: number; enrollments: number; certificates: number; revenue: number; recent: { reference: string; amount: number; target_slug: string; created_at: string; name: string }[]; top: { title: string; slug: string; learners: number }[]; signups: { d: string; n: number }[] }

export function Overview() {
  const { data: s, err } = useAdmin<Stats>('/api/admin/stats')
  if (err) return <p className="adm-err">{err}</p>
  if (!s) return <p className="adm-muted">Loading…</p>
  const max = Math.max(1, ...s.signups.map((x) => x.n))
  return (
    <>
      <PageHead title="Overview" sub="How the academy is doing right now." />
      <div className="adm-stats">
        <div><b>{s.learners}</b><span>Learners</span></div>
        <div><b>{s.enrollments}</b><span>Enrolments</span></div>
        <div><b>{naira(s.revenue)}</b><span>Revenue (paid)</span></div>
        <div><b>{s.certificates}</b><span>Certificates issued</span></div>
        <div><b>{s.published}/{s.courses}</b><span>Courses live</span></div>
      </div>
      <div className="adm-cols">
        <section className="adm-card">
          <h2>New learners, last 14 days</h2>
          {s.signups.length === 0 ? <p className="adm-muted">No sign-ups yet.</p> : (
            <div className="adm-bars" role="img" aria-label="Sign-ups per day">
              {s.signups.map((x) => <div key={x.d} title={`${x.d}: ${x.n}`}><i style={{ height: `${(x.n / max) * 100}%` }} /><span>{x.n}</span></div>)}
            </div>
          )}
        </section>
        <section className="adm-card">
          <h2>Top courses</h2>
          <ol className="adm-list">{s.top.map((t) => <li key={t.slug}><Link href={`/admin/courses/${t.slug}`}>{t.title}</Link><b>{t.learners}</b></li>)}</ol>
        </section>
        <section className="adm-card" style={{ gridColumn: '1 / -1' }}>
          <h2>Recent payments</h2>
          {s.recent.length === 0 ? <p className="adm-muted">No paid orders yet.</p> : (
            <table className="adm-table"><tbody>{s.recent.map((p) => <tr key={p.reference}><td>{p.name}</td><td>{p.target_slug}</td><td>{naira(p.amount)}</td><td>{when(p.created_at)}</td></tr>)}</tbody></table>
          )}
        </section>
      </div>
    </>
  )
}

export function CoursesList() {
  const { data, err, reload } = useAdmin<{ courses: Course[] }>('/api/admin/courses')
  const [msg, setMsg] = useState('')
  if (err) return <p className="adm-err">{err}</p>
  if (!data) return <p className="adm-muted">Loading…</p>
  return (
    <>
      <PageHead title="Courses" sub="Create courses, upload lessons, write quizzes and set the pass mark."><Link className="btn btn-gold" href="/admin/courses/new">New course</Link></PageHead>
      {msg && <p className="adm-err">{msg}</p>}
      <table className="adm-table">
        <thead><tr><th>Course</th><th>Category</th><th>Price</th><th>Learners</th><th>Lessons</th><th>Status</th><th /></tr></thead>
        <tbody>
          {data.courses.map((c) => (
            <tr key={c.slug}>
              <td><Link href={`/admin/courses/${c.slug}`}><strong>{c.title}</strong></Link><br /><small>{c.instructorName}</small></td>
              <td><span className="adm-dot" style={{ background: cat(c.category).color }} /> {cat(c.category).name}</td>
              <td>{naira(c.price)}</td>
              <td>{c.students.toLocaleString()}</td>
              <td>{c.modules.reduce((n, m) => n + m.lessons.length, 0)}</td>
              <td><span className={`adm-pill ${c.published ? 'on' : ''}`}>{c.published ? 'Live' : 'Draft'}</span></td>
              <td className="adm-actions">
                <Link href={`/admin/courses/${c.slug}`}>Edit</Link>
                <button onClick={async () => { if (!confirm(`Delete “${c.title}”? This cannot be undone.`)) return; const j = await send(`/api/admin/courses/${c.slug}`, 'DELETE'); setMsg(j.error ?? ''); void reload() }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

type U = { id: number; name: string; email: string; role: string; suspended: number; created_at: string; courses: number; certificates: number }
export function Learners() {
  const { data, err, reload } = useAdmin<{ users: U[] }>('/api/admin/users')
  const courses = useAdmin<{ courses: Course[] }>('/api/admin/courses').data?.courses ?? []
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')
  if (err) return <p className="adm-err">{err}</p>
  if (!data) return <p className="adm-muted">Loading…</p>
  const list = data.users.filter((u) => (u.name + u.email).toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <PageHead title="Learners" sub={`${data.users.length} accounts`}><input className="adm-input" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} /></PageHead>
      {msg && <p className="adm-err">{msg}</p>}
      <table className="adm-table">
        <thead><tr><th>Name</th><th>Joined</th><th>Courses</th><th>Certificates</th><th>Role</th><th /></tr></thead>
        <tbody>
          {list.map((u) => (
            <tr key={u.id} className={u.suspended ? 'adm-off' : ''}>
              <td><strong>{u.name}</strong><br /><small>{u.email}</small></td>
              <td>{when(u.created_at)}</td><td>{u.courses}</td><td>{u.certificates}</td>
              <td>{u.role}{u.suspended ? ' · suspended' : ''}</td>
              <td className="adm-actions">
                <select aria-label="Grant free access" value="" onChange={async (e) => { if (!e.target.value) return; const j = await send(`/api/admin/users/${u.id}`, 'POST', { slug: e.target.value }); setMsg(j.error ?? `Access granted to ${u.name}.`); void reload() }}>
                  <option value="">Grant course…</option>
                  {courses.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
                </select>
                <button onClick={async () => { const j = await send(`/api/admin/users/${u.id}`, 'POST', { reset: true }); if (j.error) return setMsg(j.error); prompt(`Copy this link and send it to ${u.name}. It works once, for 24 hours.`, location.origin + String(j.path)) }}>Reset link</button>
                <button onClick={async () => { const j = await send(`/api/admin/users/${u.id}`, 'PATCH', { suspended: !u.suspended }); setMsg(j.error ?? ''); void reload() }}>{u.suspended ? 'Restore' : 'Suspend'}</button>
                <button onClick={async () => { const j = await send(`/api/admin/users/${u.id}`, 'PATCH', { role: u.role === 'admin' ? 'learner' : 'admin' }); setMsg(j.error ?? ''); void reload() }}>{u.role === 'admin' ? 'Remove admin' : 'Make admin'}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

type C = { no: string; name: string; score: number; issued_at: string; revoked: number; course: string }
export function Certificates() {
  const { data, err, reload } = useAdmin<{ certificates: C[] }>('/api/admin/certificates')
  if (err) return <p className="adm-err">{err}</p>
  if (!data) return <p className="adm-muted">Loading…</p>
  return (
    <>
      <PageHead title="Certificates" sub="Change the wording, and revoke a certificate to stop it verifying at once." />
      <CertDesigner />
      <table className="adm-table">
        <thead><tr><th>Number</th><th>Learner</th><th>Course</th><th>Score</th><th>Issued</th><th /></tr></thead>
        <tbody>
          {data.certificates.length === 0 && <tr><td colSpan={6} className="adm-muted">None issued yet.</td></tr>}
          {data.certificates.map((c) => (
            <tr key={c.no} className={c.revoked ? 'adm-off' : ''}>
              <td><Link href={`/certificate/${c.no}`}>{c.no}</Link></td><td>{c.name}</td><td>{c.course}</td><td>{c.score}%</td><td>{when(c.issued_at)}</td>
              <td className="adm-actions"><button onClick={async () => { await send(`/api/admin/certificates/${c.no}`, 'PATCH', { revoked: !c.revoked }); void reload() }}>{c.revoked ? 'Restore' : 'Revoke'}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

type P = { reference: string; amount: number; status: string; target_type: string; target_slug: string; created_at: string; name: string; email: string }
export function Payments() {
  const { data, err } = useAdmin<{ payments: P[] }>('/api/admin/payments')
  if (err) return <p className="adm-err">{err}</p>
  if (!data) return <p className="adm-muted">Loading…</p>
  return (
    <>
      <PageHead title="Payments" sub="Every checkout attempt. Only “success” grants access." />
      <table className="adm-table">
        <thead><tr><th>Reference</th><th>Learner</th><th>For</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
        <tbody>
          {data.payments.length === 0 && <tr><td colSpan={6} className="adm-muted">No payments yet.</td></tr>}
          {data.payments.map((p) => <tr key={p.reference}><td><small>{p.reference}</small></td><td>{p.name}<br /><small>{p.email}</small></td><td>{p.target_type}: {p.target_slug}</td><td>{naira(p.amount)}</td><td><span className={`adm-pill ${p.status === 'success' ? 'on' : ''}`}>{p.status}</span></td><td>{when(p.created_at)}</td></tr>)}
        </tbody>
      </table>
    </>
  )
}

type Cm = { id: number; text: string; hidden: number; created_at: string; name: string; lesson: string }
export function Moderation() {
  const { data, err, reload } = useAdmin<{ comments: Cm[] }>('/api/admin/comments')
  if (err) return <p className="adm-err">{err}</p>
  if (!data) return <p className="adm-muted">Loading…</p>
  return (
    <>
      <PageHead title="Comments" sub="Hide anything unrelated or abusive. Hidden comments disappear from lessons." />
      <table className="adm-table">
        <tbody>
          {data.comments.length === 0 && <tr><td className="adm-muted">No comments yet.</td></tr>}
          {data.comments.map((c) => (
            <tr key={c.id} className={c.hidden ? 'adm-off' : ''}>
              <td><strong>{c.name}</strong> on <em>{c.lesson}</em> · <small>{when(c.created_at)}</small><br />{c.text}</td>
              <td className="adm-actions"><button onClick={async () => { await send('/api/admin/comments', 'PATCH', { id: c.id, hidden: !c.hidden }); void reload() }}>{c.hidden ? 'Show' : 'Hide'}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
