import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { BuyBox } from '@/components/BuyBox'
import { Stars } from '@/components/CourseCard'
import { Reviews } from '@/components/Reviews'
import { SHOW_CATEGORIES } from '@/data/site'
import { Waypoints } from '@/components/Waypoints'
import { cat, hours, lessonCount } from '@/data/courses'
import { countryThumb } from '@/lib/geo'
import { getCourse, getInstructor, reviewsOf } from '@/server/queries'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCourse((await params).slug)
  return { title: c?.title ?? 'Course', description: c?.tagline }
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCourse((await params).slug)
  if (!c) notFound()
  const k = cat(c.category)
  const i = getInstructor(c.instructor)!
  const thumb = countryThumb(c.country)
  const revs = reviewsOf(c.slug)
  return (
    <>
      <section className="c-hero" style={{ ['--cc' as string]: k.color, ['--ci' as string]: k.ink }}>
        {thumb && <svg className="c-ghost" viewBox={thumb.vb} aria-hidden="true"><path d={thumb.d} /></svg>}
        <div className="c-hero-in">
          <div>
            <p className="c-crumb"><Link href="/courses">Courses</Link>{SHOW_CATEGORIES && ` / ${k.name}`}</p>
            <h1>{c.title}</h1>
            <p className="c-tag">{c.tagline}</p>
            <p className="c-meta">
              <span><strong>{c.rating.toFixed(1)}</strong> <Stars value={c.rating} /> ({c.reviews.toLocaleString()} reviews)</span>
              <span>{c.students.toLocaleString()} {c.students === 1 ? 'student' : 'students'} enrolled</span>
              <span>Taught by {i.name}</span>
              {SHOW_CATEGORIES && <span>{c.level}</span>}
              {c.updated && <span>Updated {c.updated}</span>}
            </p>
          </div>
          <div />
        </div>
      </section>

      <div className="c-body">
        <div>
          {c.outcomes.length > 0 && (
            <section className="c-section">
              <h2>What you will learn</h2>
              <ul className="learn-list">{c.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
            </section>
          )}
          <section className="c-section" aria-labelledby="cur">
            <h2 id="cur">Course content</h2>
            <p className="count">{c.modules.length} modules · {lessonCount(c)} lessons · {hours(c)}</p>
            <Waypoints c={c} />
          </section>
          <section className="c-section">
            <h2>Support community</h2>
            <div className="note"><p><strong>Stuck on a lesson? Need clarification or have questions? No worries.</strong></p><p>Once you enrol for a course, you’ll gain access to our exclusive learners’ community, where you can ask questions about topics you find challenging, seek clarification and get answers to help you understand better.</p></div>
          </section>
          <section className="c-section">
            <h2>Your instructor</h2>
            <div className="who">
              {i.photo ? <img className="avatar avatar-lg" src={`/api/img/${i.photo}`} alt={i.name} /> : <div className="avatar avatar-lg" aria-hidden="true">{i.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</div>}
              <div>
                <h3>{i.name}</h3>
                <p className="role">{i.title}, {i.country}</p>
                <p style={{ marginTop: 8 }}>{i.bio}</p>
              </div>
            </div>
          </section>
          <section className="c-section">
            <h2>Reviews</h2>
            <Reviews slug={c.slug} initial={revs} />
          </section>
        </div>
        <div className="c-aside">
          <BuyBox c={c} thumb={thumb} />
        </div>
      </div>
    </>
  )
}
