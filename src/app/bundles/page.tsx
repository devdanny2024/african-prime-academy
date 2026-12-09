import Link from 'next/link'
import { bundleValue, naira } from '@/data/courses'
import { getBundles, getCourses } from '@/server/queries'

export const metadata = { title: 'Course bundles' }
export const dynamic = 'force-dynamic'

export default function Bundles() {
  const courses = getCourses()
  const bundles = getBundles()
  return (
    <div className="page">
      <div className="page-head">
        <h1>Bundles</h1>
        <p>Several courses, one price, lifetime access to every one of them.</p>
      </div>
      {bundles.length === 0 && <p className="empty">No bundles right now. <Link href="/courses" className="link-btn">Browse courses</Link></p>}
      <div className="bundle-row" style={{ marginTop: 18 }}>
        {bundles.map((b) => (
          <article key={b.slug} className="bundle">
            <h3>{b.title}</h3>
            <p>{b.blurb}</p>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: '#C9CEF3' }}>
              {b.courses.map((s) => <li key={s}><Link href={`/courses/${s}`} style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{courses.find((c) => c.slug === s)?.title ?? s}</Link></li>)}
            </ul>
            <p className="bundle-price"><strong>{naira(b.price)}</strong> <s>{naira(bundleValue(b, courses))}</s> <span>Save {naira(Math.max(0, bundleValue(b, courses) - b.price))}</span></p>
            <Link href={`/checkout/${b.slug}?type=bundle`} className="btn btn-gold" style={{ marginTop: 6 }}>Get the bundle</Link>
          </article>
        ))}
      </div>
    </div>
  )
}
