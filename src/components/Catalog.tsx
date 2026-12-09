'use client'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { CourseCard } from './CourseCard'
import { categories, type Course, type CategoryId } from '@/data/courses'
import type { Thumb } from '@/lib/geo'
import { SHOW_CATEGORIES } from '@/data/site'

export function Catalog({ courses, thumbs }: { courses: Course[]; thumbs: Record<string, Thumb | null> }) {
  const sp = useSearchParams()
  const [q, setQ] = useState(sp.get('q') ?? '')
  const [cats, setCats] = useState<CategoryId[]>([])
  const [level, setLevel] = useState('all')
  const [sort, setSort] = useState('popular')

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    let r = courses.filter((c) => {
      if (cats.length && !cats.includes(c.category)) return false
      if (level !== 'all' && c.level !== level) return false
      if (!t) return true
      return [c.title, c.tagline, c.instructorName ?? '', c.country].join(' ').toLowerCase().includes(t)
    })
    r = [...r].sort((a, b) => (sort === 'popular' ? b.students - a.students : sort === 'rating' ? b.rating - a.rating : sort === 'low' ? a.price - b.price : b.price - a.price))
    return r
  }, [courses, q, cats, level, sort])

  const toggle = (id: CategoryId) => setCats((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))

  return (
    <div className={SHOW_CATEGORIES ? 'cat-layout' : 'cat-plain'}>
      {SHOW_CATEGORIES && <aside className="filters" aria-label="Filters">
        <div>
          <h3>Category</h3>
          {categories.map((c) => (
            <label key={c.id}>
              <input type="checkbox" checked={cats.includes(c.id)} onChange={() => toggle(c.id)} />
              <span className="sw" style={{ ['--rc' as string]: c.color }} />
              {c.name}
            </label>
          ))}
        </div>
        <div>
          <h3>Level</h3>
          {['all', 'Beginner', 'Intermediate', 'All levels'].map((l) => (
            <label key={l}>
              <input type="radio" name="level" checked={level === l} onChange={() => setLevel(l)} />
              {l === 'all' ? 'Any level' : l}
            </label>
          ))}
        </div>
      </aside>}
      <div>
        <div className="cat-bar">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a course" aria-label="Search for a course" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
            <option value="popular">Most learners</option>
            <option value="rating">Highest rated</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
        <p className="count" aria-live="polite">{list.length} {list.length === 1 ? 'course' : 'courses'}</p>
        {list.length ? (
          <div className="grid">{list.map((c) => <CourseCard key={c.slug} c={c} thumb={thumbs[c.slug]} />)}</div>
        ) : (
          <div className="empty">No course matches “{q}”. Try a broader word like “design” or “money”.</div>
        )}
      </div>
    </div>
  )
}
