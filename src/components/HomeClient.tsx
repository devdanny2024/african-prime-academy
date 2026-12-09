'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { AfricaMap } from './AfricaMap'
import { CourseCard } from './CourseCard'
import { categories, type Course, type CategoryId } from '@/data/courses'
import type { Thumb } from '@/lib/geo'
import { FOCUS_MESSAGE, SHOW_CATEGORIES } from '@/data/site'

export function HomeClient({ courses, thumbs }: { courses: Course[]; thumbs: Record<string, Thumb | null> }) {
  const [hover, setHover] = useState<string | null>(null)
  const [filter, setFilter] = useState<CategoryId | 'all'>('all')

  const counts = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, courses.filter((x) => x.category === c.id).length])), [courses])
  const activeRegion = hover ?? (filter === 'all' ? null : categories.find((c) => c.id === filter)!.region)
  const activeCat = categories.find((c) => c.region === activeRegion)
  const shown = filter === 'all' ? courses : courses.filter((c) => c.category === filter)

  const pickRegion = (r: string) => {
    const c = categories.find((x) => x.region === r)!
    setFilter((f) => (f === c.id ? 'all' : c.id))
    document.getElementById('shelf')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>Learn a skill. Build your future.</h1>
          <p className="hero-lede">Learn practical skills from experienced African professionals. Make a one-time payment and enjoy lifetime access to your courses.</p>
          <form action="/courses" className="hero-search" role="search">
            <input name="q" type="search" placeholder="Search for a course" aria-label="Search for a course" />
            <button className="btn btn-gold">Search</button>
          </form>
          {SHOW_CATEGORIES && <ul className="regions" aria-label="Browse by category">
            {categories.map((c) => (
              <li key={c.id}>
                <button
                  className={`region-chip${activeCat?.id === c.id ? ' is-on' : ''}`}
                  style={{ ['--rc' as string]: c.color }}
                  onMouseEnter={() => setHover(c.region)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(c.region)}
                  onBlur={() => setHover(null)}
                  onClick={() => pickRegion(c.region)}
                  aria-pressed={filter === c.id}
                >
                  <i aria-hidden="true" />
                  {c.name}
                  <b>{counts[c.id]}</b>
                </button>
              </li>
            ))}
          </ul>}
        </div>
        <div className="hero-map">
          <AfricaMap interactive={SHOW_CATEGORIES} active={activeRegion} onActive={setHover} onPick={pickRegion} counts={counts} />
          {SHOW_CATEGORIES && <p className="map-caption" aria-live="polite">
            {activeCat ? <><strong>{activeCat.name}</strong> {activeCat.blurb}</> : <>Pick a region to browse its courses.</>}
          </p>}
        </div>
      </section>

      <section className="focus" aria-label="What we teach">
        <p>{FOCUS_MESSAGE}</p>
      </section>

      <section className="shelf" id="shelf" aria-labelledby="shelf-h">
        <div className="shelf-head">
          <h2 id="shelf-h">{filter === 'all' ? 'Popular courses' : categories.find((c) => c.id === filter)!.name}</h2>
          {SHOW_CATEGORIES && <div className="tabs" role="tablist" aria-label="Filter courses">
            <button role="tab" aria-selected={filter === 'all'} onClick={() => setFilter('all')}>All</button>
            {categories.map((c) => (
              <button key={c.id} role="tab" aria-selected={filter === c.id} onClick={() => setFilter(c.id)}>{c.name}</button>
            ))}
          </div>}
        </div>
        <div className="grid">
          {shown.map((c) => (
            <CourseCard key={c.slug} c={c} thumb={thumbs[c.slug]} />
          ))}
        </div>
        <p className="shelf-more"><Link href="/courses" className="btn btn-ghost">Browse all {courses.length} courses</Link></p>
      </section>
    </>
  )
}
