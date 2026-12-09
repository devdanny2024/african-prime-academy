import { notFound } from 'next/navigation'
import { CertView } from '@/components/CertView'
import { countryThumb } from '@/lib/geo'
import { getCertDesign } from '@/server/certDesign'
import { findCertificate, getCourse, getCourses, getInstructor } from '@/server/queries'

export const metadata = { title: 'Certificate' }
export const dynamic = 'force-dynamic'

export default async function CertificatePage({ params }: { params: Promise<{ no: string }> }) {
  const no = decodeURIComponent((await params).no)
  const design = getCertDesign()
  if (no === 'sample') {
    const c = getCourses()[0]
    if (!c) notFound()
    return <CertView sample design={design} cert={{ no: 'APA-SAMPLE', name: 'Your Full Name', date: new Date().toISOString().slice(0, 10), score: 85 }} title={c.title} category={c.category} instructor={c.instructorName ?? ''} thumb={countryThumb(c.country)} />
  }
  const cert = findCertificate(no)
  if (!cert || cert.revoked) notFound()
  const c = getCourse(cert.slug, { admin: true })
  if (!c) notFound()
  return <CertView design={design} cert={cert} title={c.title} category={c.category} instructor={getInstructor(c.instructor)?.name ?? ''} thumb={countryThumb(c.country)} />
}
