'use client'
import Link from 'next/link'
import { categories, cat, hours, type Course } from '@/data/courses'
import { progress, useStore } from '@/lib/store'
import { CourseThumb } from './CourseCard'
import { ShareExperience } from './ShareExperience'
import { SHOW_CATEGORIES } from '@/data/site'
import geo from '@/data/geo-lite.json'
import countries from '@/data/geo-countries.json'
import type { Thumb } from '@/lib/geo'

export function Dashboard({ courses, thumbs }: { courses: Course[]; thumbs: Record<string, Thumb | null> }) {
  const s = useStore()
  if (!s.ready) return null
  if (!s.user) {
    return (
      <div className="page">
        <div className="page-head"><h1>My learning</h1><p>Log in to see your courses, progress and certificates.</p><p style={{ marginTop: 18 }}><Link className="btn btn-gold btn-lg" href="/login?next=/dashboard">Log in</Link></p></div>
      </div>
    )
  }

  const mine = s.enrolled.map((x) => courses.find((c) => c.slug === x)!).filter(Boolean)
  const certs = Object.values(s.certs)
  const lit = new Map<string, { color: string; full: boolean }>()
  mine.forEach((c) => lit.set(c.country, { color: cat(c.category).color, full: !!s.certs[c.slug] }))
  const doneCount = certs.length
  const list = countries.countries as { name: string; d: string }[]

  return (
    <div className="page">
      <div className="page-head">
        <h1>{`${s.user.name.split(' ')[0]}’s learning`}</h1>
        <p>{mine.length ? `${mine.length} ${mine.length === 1 ? 'course' : 'courses'}, ${doneCount} completed. Each finished course lights a country on your map.` : 'Courses you enrol in appear here, with a button to join each course’s Telegram group.'}</p>
      </div>
      <div className="dash">
        <div className="mine">
          {mine.length > 0 && <ShareExperience />}
          {mine.length === 0 && (
            <div className="empty">You have not enrolled in a course yet. <Link href="/courses" className="link-btn">Find a course</Link></div>
          )}
          {mine.map((c) => {
            const p = progress(s, c)
            return (
              <article className="mine-item" key={c.slug} style={{ ['--cc' as string]: cat(c.category).color }}>
                <CourseThumb c={c} thumb={thumbs[c.slug]} />
                <div className="mine-in">
                  <h3>{c.title}</h3>
                  <div className="rail" role="img" aria-label={`${p.pct}% complete`}>
                    <i style={{ width: `${p.pct}%` }} />
                    <b style={{ left: `${Math.max(2, p.pct)}%` }} />
                  </div>
                  <p>{p.done} of {p.total} lessons · {p.quizzes} of {p.quizTotal} quizzes passed · {hours(c)}</p>
                  <div className="mine-actions">
                    <Link href={`/learn/${c.slug}`} className="btn btn-ink">{p.pct === 0 ? 'Start course' : 'Continue'}</Link>
                    {s.telegram[c.slug] && <a href={`/api/community/${c.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Join Telegram community</a>}
                    {s.certs[c.slug] && <Link href={`/certificate/${s.certs[c.slug].no}`} className="btn btn-gold">Certificate</Link>}
                  </div>
                </div>
              </article>
            )
          })}
          {mine.length > 0 && <p className="note"><strong>Community rules.</strong> The Telegram groups are strictly for questions and answers about the course you enrolled in. Unrelated posts lead to permanent removal.</p>}
        </div>

        <div className="mine">
        <section className="panel" id="certificates">
          <h2>My certificates</h2>
          {certs.length > 0 ? (
            <div className="certs">
              {certs.map((x) => <Link key={x.no} href={`/certificate/${x.no}`}><span>{courses.find((c) => c.slug === x.slug)?.title}</span><span>{x.no}</span></Link>)}
            </div>
          ) : (
            <div className="cert-empty">
              <p>Complete every lesson and pass every Module Assessment Quiz in a course. Your certificate is then created automatically and appears here, ready to print or save as a PDF.</p>
              <Link href="/certificate/sample" className="link-btn">See a sample certificate</Link>
            </div>
          )}
        </section>
        <aside className="panel" aria-label="Continent of skills">
          <h2>Continent of skills</h2>
          <p className="sub">Enrolled countries glow lightly. Completed ones glow fully.</p>
          <svg className="cmap" viewBox={`${geo.left - 10} 10 ${geo.right - geo.left + 20} ${geo.bottom - geo.top + 20}`} role="img" aria-label={`${lit.size} countries lit`}>
            {list.map((c) => {
              const l = lit.get(c.name)
              return <path key={c.name} d={c.d} className={l ? 'lit' : ''} style={l ? { ['--cc' as string]: l.color, opacity: l.full ? 1 : 0.55 } : undefined}><title>{c.name}</title></path>
            })}
          </svg>
          {SHOW_CATEGORIES && <div className="legend">{categories.map((c) => <span key={c.id} style={{ ['--rc' as string]: c.color }}><i />{c.name}</span>)}</div>}
          {mine.length === 0 && <p className="sub" style={{ marginTop: 12 }}>{courses.length} courses across {new Set(courses.map((c) => c.country)).size} countries are waiting.</p>}
        </aside>
        </div>
      </div>
    </div>
  )
}
