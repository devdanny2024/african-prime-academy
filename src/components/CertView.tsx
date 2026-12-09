'use client'
import Link from 'next/link'
import { Seal } from './Logo'
import { cat, type CategoryId } from '@/data/courses'
import type { CertDesign } from '@/data/certificate'
import type { Thumb } from '@/lib/geo'

export function CertView({ cert, title, category, instructor, thumb, design, sample = false }: { cert: { no: string; name: string; date: string; score: number }; title: string; category: CategoryId; instructor: string; thumb: Thumb | null; design: CertDesign; sample?: boolean }) {
  const k = cat(category)
  return (
    <div className="cert-wrap">
      {sample && <p className="note no-print" style={{ marginBottom: 14 }}><strong>This is a sample.</strong> Your own certificate appears under My learning once you finish every lesson and pass every Module Assessment Quiz.</p>}
      <div className="cert">
        {thumb && <svg className="cert-map" viewBox={thumb.vb} aria-hidden="true"><path d={thumb.d} fill={k.color} /></svg>}
        {sample && <span className="cert-sample" aria-hidden="true">SAMPLE</span>}
        <Seal size={116} />
        <p style={{ fontWeight: 600, color: 'var(--mute)' }}>{design.intro}</p>
        <p className="who-name">{cert.name}</p>
        <p style={{ marginTop: 8 }}>{design.statement}</p>
        <h1>{title}</h1>
        <p>Taught by {instructor}. Average quiz score {cert.score}%.</p>
        {design.signatory && <p className="cert-sign"><b>{design.signatory}</b>{design.signatoryTitle}</p>}
        <div className="cert-meta">
          <div><b>Issued</b>{new Date(cert.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <div><b>Certificate number</b><span className="cert-no">{cert.no}</span></div>
          <div><b>Verify at</b>africanprimeacademy.com/verify</div>
        </div>
        {design.footnote && <p style={{ fontSize: 13, color: 'var(--mute)' }}>{design.footnote}</p>}
      </div>
      {!sample && (
        <p className="no-print" style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-gold" onClick={() => window.print()}>Print or save as PDF</button>
          <Link href={`/verify?no=${cert.no}`} className="btn btn-ghost">Check verification</Link>
        </p>
      )}
    </div>
  )
}
