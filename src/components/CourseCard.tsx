import Link from 'next/link'
import { cat, naira, hours, type Course } from '@/data/courses'
import type { Thumb } from '@/lib/geo'
import { SHOW_CATEGORIES } from '@/data/site'

export function Stars({ value }: { value: number }) {
  return (
    <span className="stars" aria-label={`${value} out of 5`}>
      <span className="stars-bg">★★★★★</span>
      <span className="stars-fg" style={{ width: `${(value / 5) * 100}%` }}>★★★★★</span>
    </span>
  )
}

export function CourseThumb({ c, thumb, large = false }: { c: Course; thumb: Thumb | null; large?: boolean }) {
  const k = cat(c.category)
  return (
    <div className={`thumb${large ? ' thumb-lg' : ''}`} style={{ ['--cc' as string]: k.color, ['--ci' as string]: k.ink }}>
      {c.thumb ? (
        <img className="thumb-img" src={`/api/img/${c.thumb}`} alt="" loading="lazy" />
      ) : thumb && (
        <svg viewBox={thumb.vb} aria-hidden="true">
          <path d={thumb.d} />
        </svg>
      )}
    </div>
  )
}

export function CourseCard({ c, thumb }: { c: Course; thumb: Thumb | null }) {
  const k = cat(c.category)
  return (
    <Link href={`/courses/${c.slug}`} className="card" style={{ ['--cc' as string]: k.color, ['--ci' as string]: k.ink }}>
      <CourseThumb c={c} thumb={thumb} />
      <div className="card-body">
        {SHOW_CATEGORIES && <p className="card-cat">{k.name}</p>}
        <h3 className="card-title">{c.title}</h3>
        <p className="card-by">{c.instructorName}</p>
        <p className="card-rate">
          <strong>{c.rating.toFixed(1)}</strong> <Stars value={c.rating} /> <span>({c.reviews.toLocaleString()})</span>
        </p>
        <p className="card-meta">{hours(c)} · {c.students.toLocaleString()} {c.students === 1 ? 'student' : 'students'}</p>
        <p className="card-price">
          <strong>{naira(c.price)}</strong>
          {c.was && <s>{naira(c.was)}</s>}
          <span>Lifetime access</span>
        </p>
      </div>
    </Link>
  )
}
