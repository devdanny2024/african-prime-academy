'use client'
import Link from 'next/link'
import { useState } from 'react'
import { CourseThumb } from './CourseCard'
import { hours, lessonCount, naira, type Course } from '@/data/courses'
import { useStore } from '@/lib/store'
import type { Thumb } from '@/lib/geo'
import { benefits } from '@/data/site'

export function BuyBox({ c, thumb }: { c: Course; thumb: Thumb | null }) {
  const s = useStore()
  const [preview, setPreview] = useState(false)
  const owned = s.enrolled.includes(c.slug)
  return (
    <aside className="buy" aria-label="Enrol">
      <div style={{ position: 'relative' }}>
        <CourseThumb c={c} thumb={thumb} />
        <button className="buy-play" onClick={() => setPreview(true)} aria-label="Play intro video">
          <span><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg></span>
        </button>
      </div>
      <div className="buy-body">
        {preview && <p className="note"><strong>Intro video.</strong> In the live site this streams from the course’s protected video host. It has no download button.</p>}
        <p className="buy-price"><strong>{naira(c.price)}</strong>{c.was && <s>{naira(c.was)}</s>}</p>
        {owned ? (
          <Link href={`/learn/${c.slug}`} className="btn btn-gold btn-lg">Continue learning</Link>
        ) : (
          <Link href={`/checkout/${c.slug}`} className="btn btn-gold btn-lg">Enrol now</Link>
        )}
        <p className="buy-lessons">{lessonCount(c)} video lessons, {hours(c)} in total</p>
        <h3>Course Benefits</h3>
        <ul>
          {benefits.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </div>
    </aside>
  )
}
