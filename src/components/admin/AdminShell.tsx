'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { Mark } from '../Logo'
import { actions } from '@/lib/store'

const nav = [
  ['/admin', 'Overview'],
  ['/admin/courses', 'Courses'],
  ['/admin/bundles', 'Bundles'],
  ['/admin/instructors', 'Instructors'],
  ['/admin/learners', 'Learners'],
  ['/admin/certificates', 'Certificates'],
  ['/admin/payments', 'Payments'],
  ['/admin/moderation', 'Comments'],
  ['/admin/settings', 'Settings'],
] as const

export function AdminShell({ name, children }: { name: string; children: React.ReactNode }) {
  const path = usePathname()
  const router = useRouter()
  return (
    <div className="adm">
      <aside className="adm-side">
        <Link href="/admin" className="adm-brand"><Mark size={38} /><span>Admin</span></Link>
        <nav aria-label="Admin">
          {nav.map(([href, label]) => (
            <Link key={href} href={href} aria-current={(href === '/admin' ? path === href : path.startsWith(href)) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="adm-foot">
          <p>{name}</p>
          <Link href="/">View site</Link>
          <button onClick={async () => { await actions.signOut(); router.push('/login') }}>Sign out</button>
        </div>
      </aside>
      <div className="adm-main">{children}</div>
    </div>
  )
}

export function useAdmin<T>(url: string) {
  const [data, setData] = useState<T | null>(null)
  const [err, setErr] = useState('')
  const load = useCallback(async () => {
    const r = await fetch(url, { cache: 'no-store' })
    const j = await r.json()
    if (j.error) setErr(j.error)
    else setData(j as T)
  }, [url])
  useEffect(() => { void load() }, [load])
  return { data, err, reload: load }
}

export async function send(url: string, method: string, body?: unknown): Promise<{ error?: string } & Record<string, unknown>> {
  const r = await fetch(url, { method, headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
  return r.json().catch(() => ({ error: 'Unexpected response.' }))
}

export function PageHead({ title, children, sub }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <header className="adm-head">
      <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      <div className="adm-head-actions">{children}</div>
    </header>
  )
}

export const naira = (n: number) => '₦' + n.toLocaleString('en-NG')
export const when = (s: string) => new Date(s.replace(' ', 'T') + (s.includes('T') || s.length <= 10 ? '' : 'Z')).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
