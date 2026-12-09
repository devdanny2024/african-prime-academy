'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { send, useAdmin } from './AdminShell'
import type { CertDesign } from '@/data/certificate'

const fields: [keyof CertDesign, string, string][] = [
  ['intro', 'Opening line', ''],
  ['statement', 'Line before the course title', ''],
  ['signatory', 'Name of signatory', 'Optional'],
  ['signatoryTitle', 'Signatory’s position', 'Optional'],
  ['footnote', 'Small note at the bottom', 'Optional'],
]

export function CertDesigner() {
  const { data } = useAdmin<{ design: CertDesign }>('/api/admin/certificate-design')
  const [d, setD] = useState<CertDesign | null>(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { if (data) setD(data.design) }, [data])
  if (!d) return null
  return (
    <section className="adm-card adm-form">
      <h2>Certificate wording</h2>
      {fields.map(([k, label, ph]) => <label key={k}>{label}<input value={d[k]} placeholder={ph} maxLength={200} onChange={(e) => setD({ ...d, [k]: e.target.value })} /></label>)}
      {msg && <p className={msg === 'Saved.' ? 'adm-ok' : 'adm-err'} role="status">{msg}</p>}
      <div className="adm-row">
        <button className="btn btn-gold" onClick={async () => { const j = await send('/api/admin/certificate-design', 'PUT', d); setMsg(j.error ?? 'Saved.') }}>Save wording</button>
        <Link className="btn btn-ghost" href="/certificate/sample" target="_blank">Preview sample</Link>
      </div>
    </section>
  )
}
