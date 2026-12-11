'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { CourseThumb } from './CourseCard'
import { OwnVideo } from './Player'
import { hours, lessonCount, naira, type Course } from '@/data/courses'
import { useStore } from '@/lib/store'
import type { Thumb } from '@/lib/geo'
import { benefits } from '@/data/site'

export function BuyBox({ c, thumb }: { c: Course; thumb: Thumb | null }) {
  const s = useStore()
  const [preview, setPreview] = useState(false)
  const [showBar, setShowBar] = useState(false)
  const cta = useRef<HTMLAnchorElement>(null)
  const owned = s.enrolled.includes(c.slug)
  const href = owned ? `/learn/${c.slug}` : `/checkout/${c.slug}`
  const label = owned ? 'Continue learning' : 'Enrol now'

  // Once the main Enrol button leaves the screen (either way), keep a copy pinned to the bottom.
  useEffect(() => {
    const el = cta.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <aside className="buy" aria-label="Enrol">
      <div className="buy-media">
        {preview && c.intro ? (
          <OwnVideo src={`/api/video/${c.intro}/master.m3u8`} title={`${c.title}: intro`} onEnd={() => {}} autoPlay />
        ) : (
          <>
            <CourseThumb c={c} thumb={thumb} />
            {c.intro && (
              <button className="buy-play" onClick={() => setPreview(true)} aria-label="Play intro video">
                <span><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg></span>
              </button>
            )}
          </>
        )}
      </div>
      <div className="buy-body">
        <p className="buy-price"><strong>{naira(c.price)}</strong>{c.was && <s>{naira(c.was)}</s>}</p>
        <Link ref={cta} href={href} className="btn btn-gold btn-lg">{label}</Link>
        <p className="buy-lessons">{lessonCount(c)} video lessons, {hours(c)} in total</p>
        <h3>Course Benefits</h3>
        <ul>
          {benefits.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </div>
      <div className={`enrol-bar${showBar ? ' on' : ''}`} aria-hidden={!showBar}>
        <p><strong>{naira(c.price)}</strong>{c.was && <s>{naira(c.was)}</s>}</p>
        <Link href={href} className="btn btn-gold" tabIndex={showBar ? 0 : -1}>{label}</Link>
      </div>
    </aside>
  )
}
