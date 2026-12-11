'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { PageHead, send } from './AdminShell'
import { VideoUpload } from './VideoUpload'
import { ImageUpload } from './ImageUpload'
import { categories, type Course, type Instructor } from '@/data/courses'

type Q = { q: string; options: string[]; answer: number }
type L = { id?: string; title: string; minutes: number; videoProvider: string; videoRef: string; materials: string[] }
type M = { id?: string; title: string; lessons: L[]; quiz: Q[] }
type F = { title: string; tagline: string; category: string; instructor: string; country: string; price: number; was: number | ''; level: string; passMark: number; telegram: string; outcomes: string[]; updated: string; published: boolean; introRef: string; thumb: string | null; modules: M[] }

const blank = (instructor: string): F => ({ title: '', tagline: '', category: 'tech', instructor, country: 'Nigeria', price: 10000, was: '', level: 'Beginner', passMark: 70, telegram: '', outcomes: [], updated: '', published: false, introRef: '', thumb: null, modules: [] })

const fromCourse = (c: Course & { introRef?: string | null }): F => ({
  title: c.title, tagline: c.tagline, category: c.category, instructor: c.instructor, country: c.country, price: c.price, was: c.was ?? '', level: c.level, passMark: c.passMark, telegram: c.telegram, outcomes: c.outcomes, updated: c.updated, published: c.published !== false, introRef: c.introRef ?? '', thumb: c.thumb ?? null,
  modules: c.modules.map((m) => ({ id: m.id, title: m.title, lessons: m.lessons.map((l) => ({ id: l.id, title: l.title, minutes: l.minutes, videoProvider: l.videoProvider ?? 'none', videoRef: l.videoRef ?? '', materials: l.materials ?? [] })), quiz: m.quiz.map((q) => ({ q: q.q, options: q.options, answer: q.answer ?? 0 })) })),
})

const move = <T,>(a: T[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= a.length) return a; const n = [...a]; [n[i], n[j]] = [n[j], n[i]]; return n }

export function CourseEditor({ course, instructors, countries }: { course?: Course; instructors: Instructor[]; countries: string[] }) {
  const router = useRouter()
  const [f, setF] = useState<F>(course ? fromCourse(course) : blank(instructors[0]?.id ?? ''))
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof F>(k: K, v: F[K]) => setF((x) => ({ ...x, [k]: v }))
  const setMod = (i: number, m: Partial<M>) => set('modules', f.modules.map((x, k) => (k === i ? { ...x, ...m } : x)))
  const setLesson = (mi: number, li: number, l: Partial<L>) => setMod(mi, { lessons: f.modules[mi].lessons.map((x, k) => (k === li ? { ...x, ...l } : x)) })
  const setQ = (mi: number, qi: number, q: Partial<Q>) => setMod(mi, { quiz: f.modules[mi].quiz.map((x, k) => (k === qi ? { ...x, ...q } : x)) })

  const save = async () => {
    setBusy(true); setMsg(null)
    const body = { ...f, was: f.was === '' ? null : f.was }
    const j = course ? await send(`/api/admin/courses/${course.slug}`, 'PUT', body) : await send('/api/admin/courses', 'POST', body)
    setBusy(false)
    if (j.error) return setMsg({ ok: false, t: String(j.error) })
    if (!course) return router.push(`/admin/courses/${j.slug}`)
    setMsg({ ok: true, t: 'Saved. Changes are live now.' })
    router.refresh()
  }

  return (
    <>
      <PageHead title={course ? f.title || 'Edit course' : 'New course'} sub={course ? `/courses/${course.slug}` : 'Fill in the details, then add modules, lessons and quizzes.'}>
        {course && <a className="btn btn-ghost" href={`/courses/${course.slug}`} target="_blank" rel="noreferrer">View on site</a>}
        <button className="btn btn-gold" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save course'}</button>
      </PageHead>
      {msg && <p className={msg.ok ? 'adm-ok' : 'adm-err'} role="status">{msg.t}</p>}

      <section className="adm-card adm-form adm-grid2">
        <h2 style={{ gridColumn: '1/-1' }}>Details</h2>
        <label style={{ gridColumn: '1/-1' }}>Title<input value={f.title} onChange={(e) => set('title', e.target.value)} /></label>
        <label style={{ gridColumn: '1/-1' }}>One-line summary<input value={f.tagline} onChange={(e) => set('tagline', e.target.value)} /></label>
        <label>Category <small>(hidden on the website for now)</small><select value={f.category} onChange={(e) => set('category', e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Instructor<select value={f.instructor} onChange={(e) => set('instructor', e.target.value)}>{instructors.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select></label>
        <label>Country on the map<select value={f.country} onChange={(e) => set('country', e.target.value)}>{countries.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Level <small>(hidden on the website for now)</small><select value={f.level} onChange={(e) => set('level', e.target.value)}><option>Beginner</option><option>Intermediate</option><option>All levels</option></select></label>
        <label>Price (₦)<input type="number" min={0} value={f.price} onChange={(e) => set('price', Number(e.target.value))} /></label>
        <label>Old price to strike through (₦, optional)<input type="number" min={0} value={f.was} onChange={(e) => set('was', e.target.value === '' ? '' : Number(e.target.value))} /></label>
        <label>Quiz pass mark (%)<input type="number" min={1} max={100} value={f.passMark} onChange={(e) => set('passMark', Number(e.target.value))} /></label>
        <label>Last updated (shown to learners)<input value={f.updated} onChange={(e) => set('updated', e.target.value)} placeholder="December 2026" /></label>
        <label style={{ gridColumn: '1/-1' }}>Telegram community link<input value={f.telegram} onChange={(e) => set('telegram', e.target.value)} placeholder="https://t.me/your_group" /><small>Enrolled learners get a Join button. The link is not shown on the website. Turn on “Request to join” in Telegram so a shared link cannot let strangers in.</small></label>
        <label style={{ gridColumn: '1/-1' }}>What learners will be able to do (one per line)<textarea rows={4} value={f.outcomes.join('\n')} onChange={(e) => set('outcomes', e.target.value.split('\n'))} /></label>
        <div style={{ gridColumn: '1/-1' }} className="adm-field"><span>Course thumbnail</span><ImageUpload value={f.thumb} onChange={(v) => set('thumb', v)} hint="Shown on course cards and the course page. Landscape, 1280 × 720 works best. JPG, PNG or WEBP under 4 MB." /></div>
        <div style={{ gridColumn: '1/-1' }} className="adm-field"><span>Intro video <small>(free preview anyone can watch on the course page)</small></span><VideoUpload value={/^[a-f0-9]{20}$/.test(f.introRef) ? f.introRef : ''} onChange={(id) => set('introRef', id)} onDuration={() => {}} />{f.introRef && <button type="button" className="img-up-rm" onClick={() => set('introRef', '')}>Remove intro video</button>}</div>
        <label className="adm-check" style={{ gridColumn: '1/-1' }}><input type="checkbox" checked={f.published} onChange={(e) => set('published', e.target.checked)} />Published. Visible on the website and open for enrolment</label>
      </section>

      <div className="adm-sec-head"><h2>Curriculum</h2><button className="btn btn-ghost" onClick={() => set('modules', [...f.modules, { title: '', lessons: [], quiz: [] }])}>Add module</button></div>
      {f.modules.length === 0 && <p className="adm-muted">No modules yet. A module groups lessons and ends with a quiz.</p>}
      {f.modules.map((m, mi) => (
        <section className="adm-card adm-mod" key={m.id ?? `n${mi}`}>
          <div className="adm-row">
            <input className="adm-input grow" aria-label="Module title" placeholder={`Module ${mi + 1} title`} value={m.title} onChange={(e) => setMod(mi, { title: e.target.value })} />
            <button title="Move up" onClick={() => set('modules', move(f.modules, mi, -1))}>↑</button>
            <button title="Move down" onClick={() => set('modules', move(f.modules, mi, 1))}>↓</button>
            <button onClick={() => { if (confirm('Remove this module and its lessons and quiz? Learners’ progress on it is lost.')) set('modules', f.modules.filter((_, k) => k !== mi)) }}>Remove</button>
          </div>

          <h3>Lessons</h3>
          {m.lessons.map((l, li) => (
            <div className="adm-lesson" key={l.id ?? `n${li}`}>
              <div className="adm-row">
                <input className="adm-input grow" aria-label="Lesson title" placeholder="Lesson title" value={l.title} onChange={(e) => setLesson(mi, li, { title: e.target.value })} />
                <input className="adm-input" style={{ width: 84 }} type="number" min={1} aria-label="Minutes" value={l.minutes} onChange={(e) => setLesson(mi, li, { minutes: Number(e.target.value) })} /><small>min</small>
                <button title="Move up" onClick={() => setMod(mi, { lessons: move(m.lessons, li, -1) })}>↑</button>
                <button title="Move down" onClick={() => setMod(mi, { lessons: move(m.lessons, li, 1) })}>↓</button>
                <button onClick={() => setMod(mi, { lessons: m.lessons.filter((_, k) => k !== li) })}>✕</button>
              </div>
              <div className="adm-row">
                <select aria-label="Video source" value={l.videoProvider} onChange={(e) => setLesson(mi, li, { videoProvider: e.target.value, videoRef: '' })}>
                  <option value="none">No video yet</option><option value="own">Our own server (upload a file)</option><option value="bunny">Bunny Stream (protected)</option><option value="embed">Embed link (https)</option>
                </select>
                {l.videoProvider === 'own' && <VideoUpload value={l.videoRef} onChange={(id) => setLesson(mi, li, { videoRef: id })} onDuration={(minutes) => setLesson(mi, li, { minutes })} />}
                {l.videoProvider !== 'none' && l.videoProvider !== 'own' && <input className="adm-input grow" aria-label="Video ID or link" placeholder={l.videoProvider === 'bunny' ? 'Bunny video ID (GUID)' : 'https://…'} value={l.videoRef} onChange={(e) => setLesson(mi, li, { videoRef: e.target.value })} />}
              </div>
              <textarea className="adm-input" rows={2} aria-label="Attached materials" placeholder="Attached materials, one per line (file names or links)" value={l.materials.join('\n')} onChange={(e) => setLesson(mi, li, { materials: e.target.value.split('\n') })} />
            </div>
          ))}
          <button className="btn btn-ghost" onClick={() => setMod(mi, { lessons: [...m.lessons, { title: '', minutes: 10, videoProvider: 'none', videoRef: '', materials: [] }] })}>Add lesson</button>

          <h3>Module Assessment Quiz <small>({m.quiz.length} questions. Add as many as you like; 5 to 10 is planned. Learners need {f.passMark}% to pass)</small></h3>
          {m.quiz.map((q, qi) => (
            <div className="adm-lesson" key={qi}>
              <div className="adm-row">
                <input className="adm-input grow" aria-label="Question" placeholder={`Question ${qi + 1}`} value={q.q} onChange={(e) => setQ(mi, qi, { q: e.target.value })} />
                <button onClick={() => setMod(mi, { quiz: m.quiz.filter((_, k) => k !== qi) })}>✕</button>
              </div>
              {q.options.map((o, oi) => (
                <div className="adm-row" key={oi}>
                  <input type="radio" aria-label={`Option ${oi + 1} is correct`} name={`m${mi}q${qi}`} checked={q.answer === oi} onChange={() => setQ(mi, qi, { answer: oi })} />
                  <input className="adm-input grow" aria-label={`Option ${oi + 1}`} placeholder={`Option ${oi + 1}`} value={o} onChange={(e) => setQ(mi, qi, { options: q.options.map((x, k) => (k === oi ? e.target.value : x)) })} />
                  {q.options.length > 2 && <button onClick={() => setQ(mi, qi, { options: q.options.filter((_, k) => k !== oi), answer: q.answer >= oi && q.answer > 0 ? q.answer - 1 : q.answer })}>✕</button>}
                </div>
              ))}
              <div className="adm-row"><button onClick={() => setQ(mi, qi, { options: [...q.options, ''] })}>Add option</button><small>Tick the correct answer.</small></div>
            </div>
          ))}
          <button className="btn btn-ghost" onClick={() => setMod(mi, { quiz: [...m.quiz, { q: '', options: ['', '', '', ''], answer: 0 }] })}>Add question</button>
        </section>
      ))}

      <div className="adm-save-bar">
        {msg && <span className={msg.ok ? 'adm-ok' : 'adm-err'}>{msg.t}</span>}
        <button className="btn btn-gold btn-lg" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save course'}</button>
      </div>
    </>
  )
}
