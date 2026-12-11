import Link from 'next/link'
import { ABOUT } from '@/data/site'

export const metadata = { title: 'About Us' }

export default function AboutPage() {
  return (
    <div className="page-plain">
      <h1>About Us</h1>
      {ABOUT.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
      <p style={{ marginTop: 28 }}><Link className="btn btn-gold btn-lg" href="/courses">See our courses</Link></p>
    </div>
  )
}
