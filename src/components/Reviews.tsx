'use client'
import { useState } from 'react'
import { Avatar } from './Avatar'
import { Stars } from './CourseCard'
import { api, useStore } from '@/lib/store'

export type Review = { name: string; avatar: string | null; rating: number; text: string; created_at: string }

export function Reviews({ slug, initial }: { slug: string; initial: Review[] }) {
  const s = useStore()
  const [list, setList] = useState(initial)
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  return (
    <>
      {s.enrolled.includes(slug) && (
        <form className="rev-form" onSubmit={async (e) => {
          e.preventDefault()
          if (!text.trim()) return
          const j = await api<{ reviews: Review[] }>(`/api/courses/${slug}/review`, 'POST', { rating, text })
          if (j.error) return setMsg(j.error)
          setList(j.reviews); setText(''); setMsg('')
        }}>
          <label>Your rating
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'star' : 'stars'}</option>)}</select>
          </label>
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="What did you think of this course?" aria-label="Your review" />
          <button className="btn btn-ink">Post review</button>
          {msg && <p className="verify-res bad" role="alert">{msg}</p>}
        </form>
      )}
      {list.length === 0 && <p className="count">No written reviews yet. Enrolled learners can add the first one.</p>}
      {list.map((r, n) => (
        <article className="rev" key={n}>
          <header><Avatar name={r.name} src={r.avatar} /> <strong>{r.name}</strong> <Stars value={r.rating} /> <span>{new Date(r.created_at.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span></header>
          <p>{r.text}</p>
        </article>
      ))}
    </>
  )
}
