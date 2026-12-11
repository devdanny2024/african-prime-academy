'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Mark } from './Logo'
import { Avatar } from './Avatar'
import { type Course, type Module } from '@/data/courses'
import { actions, api, progress, useStore } from '@/lib/store'
import type { Thumb } from '@/lib/geo'

type Node = { kind: 'lesson'; id: string } | { kind: 'quiz'; id: string }

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export function Player({ course: c, thumb }: { course: Course; thumb: Thumb | null }) {
  const s = useStore()
  const slug = c.slug
  const done = s.done[slug] ?? []
  const [node, setNode] = useState<Node | null>(null)
  const [tab, setTab] = useState<'overview' | 'comments' | 'materials' | 'community'>('overview')

  useEffect(() => {
    if (!s.ready || node) return
    const first = c.modules.flatMap((m) => m.lessons).find((l) => !done.includes(l.id)) ?? c.modules[0]?.lessons[0]
    if (first) setNode({ kind: 'lesson', id: first.id })
  }, [s.ready]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!s.ready) return <div className="learn" />
  if (!s.user || !s.enrolled.includes(slug)) {
    return (
      <div className="page" style={{ background: 'var(--haze)', minHeight: '100vh', color: 'var(--ink)' }}>
        <div className="page-head">
          <h1>{s.user ? 'Enrol to watch' : 'Log in to watch'}</h1>
          <p>{s.user ? `You have not enrolled in ${c.title} yet. Enrol once, and it is yours for life.` : 'Log in to continue your course.'}</p>
          <p style={{ marginTop: 18 }}>
            {s.user ? <Link className="btn btn-gold btn-lg" href={`/checkout/${slug}`}>Enrol in this course</Link> : <Link className="btn btn-gold btn-lg" href={`/login?next=/learn/${slug}`}>Log in</Link>}
          </p>
        </div>
      </div>
    )
  }
  if (!node) return <div className="learn" />

  const p = progress(s, c)
  const cert = s.certs[slug]
  const mod: Module | undefined = node.kind === 'quiz' ? c.modules.find((m) => m.id === node.id) : c.modules.find((m) => m.lessons.some((l) => l.id === node.id))
  if (!mod) return <div className="learn" />
  const lesson = node.kind === 'lesson' ? mod.lessons.find((l) => l.id === node.id)! : null
  const flat: Node[] = c.modules.flatMap((m) => [...m.lessons.map((l) => ({ kind: 'lesson', id: l.id }) as Node), ...(m.quiz.length ? [{ kind: 'quiz', id: m.id } as Node] : [])])
  const idx = flat.findIndex((n) => n.kind === node.kind && n.id === node.id)
  const next = flat[idx + 1]
  const prev = idx > 0 ? flat[idx - 1] : undefined
  const tg = s.telegram[slug]

  return (
    <div className="learn">
      <div className="learn-top">
        <Link href="/dashboard" aria-label="Back to my learning" style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Mark size={34} /></Link>
        <h1>{c.title}</h1>
        <div className="grow">
          <span>{p.pct}% complete</span>
          <span className="meter" aria-hidden="true"><i style={{ width: `${p.pct}%` }} /></span>
          {cert && <Link className="btn btn-gold" href={`/certificate/${cert.no}`}>Certificate</Link>}
          <Link className="link-btn" style={{ color: '#fff' }} href="/dashboard">My learning</Link>
        </div>
      </div>

      <div className="learn-main">
        <div className="stage">
          {lesson ? (
            <>
              <VideoStage key={lesson.id} lessonId={lesson.id} title={lesson.title} sub={`${mod.title} · ${c.title}`} minutes={lesson.minutes} thumb={thumb} onEnd={() => void actions.toggleLesson(lesson.id, true)} />
              <div className="stage-in">
                <h2>{lesson.title}</h2>
                <div className="stage-actions">
                  <button className={`btn ${done.includes(lesson.id) ? 'btn-ghost' : 'btn-gold'}`} onClick={() => void actions.toggleLesson(lesson.id, !done.includes(lesson.id))}>
                    {done.includes(lesson.id) ? 'Completed. Undo' : 'Mark as complete'}
                  </button>
                  {prev && <button className="btn btn-ghost" onClick={() => setNode(prev)}>{prev.kind === 'quiz' ? 'Previous: Module Assessment Quiz' : 'Previous lesson'}</button>}
                  {next && <button className="btn btn-ink" onClick={() => { void actions.toggleLesson(lesson.id, true); setNode(next) }}>{next.kind === 'quiz' ? 'Go to Module Assessment Quiz' : 'Next lesson'}</button>}
                </div>
                <div className="subtabs" role="tablist">
                  {(['overview', 'comments', 'materials', 'community'] as const).map((t) => (
                    <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t === 'community' ? 'Ask the community' : t[0].toUpperCase() + t.slice(1)}</button>
                  ))}
                </div>
                {tab === 'overview' && (
                  <div>
                    <p>{c.tagline}</p>
                    <p style={{ marginTop: 10, color: 'var(--mute)' }}>Taught by {c.instructorName}. Videos stream on this site only and cannot be downloaded.</p>
                    {cert && <p className="note" style={{ marginTop: 16 }}><strong>Your certificate is ready.</strong> <Link href={`/certificate/${cert.no}`} style={{ textDecoration: 'underline' }}>View certificate {cert.no}</Link></p>}
                  </div>
                )}
                {tab === 'comments' && <Comments lessonId={lesson.id} />}
                {tab === 'materials' && (
                  <ul style={{ paddingLeft: 18 }}>
                    {(lesson.materials ?? []).length ? lesson.materials!.map((m) => <li key={m}>{m}</li>) : <li>No extra files for this lesson.</li>}
                  </ul>
                )}
                {tab === 'community' && <Community title={c.title} slug={slug} ready={!!tg} />}
              </div>
            </>
          ) : (
            <div className="stage-in" style={{ paddingTop: 30 }}>
              <Quiz key={mod.id} c={c} m={mod} onNext={next ? () => setNode(next) : undefined} />
            </div>
          )}
        </div>

        <aside className="side" aria-label="Course content">
          <h2>Your route</h2>
          <div className="way">
            {c.modules.map((m) => (
              <details className="way-mod" key={m.id} open={m.id === mod.id}>
                <summary><h3>{m.title}</h3></summary>
                <ul className="way-list">
                  {m.lessons.map((l) => (
                    <li key={l.id}>
                      <button className={`node${done.includes(l.id) ? ' is-done' : ''}${node.kind === 'lesson' && node.id === l.id ? ' is-now' : ''}`} onClick={() => setNode({ kind: 'lesson', id: l.id })}>
                        <span className="tick">{done.includes(l.id) ? '✓' : ''}</span>
                        {l.title}
                        <span className="t">{l.minutes} min</span>
                      </button>
                    </li>
                  ))}
                  {m.quiz.length > 0 && (
                    <li>
                      <button className={`node is-quiz${s.quiz[m.id]?.passed ? ' is-done' : ''}${node.kind === 'quiz' && node.id === m.id ? ' is-now' : ''}`} onClick={() => setNode({ kind: 'quiz', id: m.id })}>
                        <span className="tick" />
                        <strong>Module Assessment Quiz</strong>
                        <span className="t">{s.quiz[m.id] ? `${s.quiz[m.id].score}%` : `${m.quiz.length} questions`}</span>
                      </button>
                    </li>
                  )}
                </ul>
              </details>
            ))}
          </div>
          <div className="tg">
            <strong>Course community</strong>
            <p>Ask questions and help others in the Telegram group for this course.</p>
            {tg ? <a className="btn btn-gold" href={`/api/community/${slug}`} target="_blank" rel="noopener noreferrer">Join on Telegram</a> : <p><strong>Coming soon.</strong> The group link has not been added yet.</p>}
            <p><strong>Rules.</strong> Course questions and answers only. Unrelated posts lead to permanent removal.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

function VideoStage({ lessonId, title, sub, minutes, thumb, onEnd }: { lessonId: string; title: string; sub: string; minutes: number; thumb: Thumb | null; onEnd: () => void }) {
  const [play, setPlay] = useState<{ provider: string; url: string | null; note?: string } | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let live = true
    fetch(`/api/lessons/${lessonId}/play`, { cache: 'no-store' }).then((r) => r.json()).then((j) => { if (!live) return; if (j.error) setErr(j.error); else setPlay(j) }).catch(() => live && setErr('Could not load the video.'))
    return () => { live = false }
  }, [lessonId])

  if (play?.provider === 'own' && play.url) return <OwnVideo src={play.url} title={title} onEnd={onEnd} />
  if (play?.url) {
    return (
      <div className="video" onContextMenu={(e) => e.preventDefault()}>
        <iframe src={play.url} title={title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      </div>
    )
  }
  return <Placeholder title={title} sub={err || (play ? sub + ` · ${(play as { note?: string }).note ?? 'Video coming soon'}` : sub)} minutes={minutes} thumb={thumb} onEnd={onEnd} />
}

/**
 * Our own server's video: encrypted HLS. No download button, and the learner's email is faintly overlaid so leaked
 * recordings can be traced. Below the picture: back/forward 10 seconds and a quality picker.
 */
export function OwnVideo({ src, title, onEnd, autoPlay = false }: { src: string; title: string; onEnd: () => void; autoPlay?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const hlsRef = useRef<{ currentLevel: number; levels: { height: number }[] } | null>(null)
  const s = useStore()
  const [err, setErr] = useState('')
  const [levels, setLevels] = useState<number[]>([]) // heights, index = hls level
  const [level, setLevel] = useState(-1) // -1 = Auto
  const [playing, setPlaying] = useState(0) // height actually playing
  useEffect(() => {
    const v = ref.current
    if (!v) return
    let hls: { destroy: () => void } | null = null
    let live = true
    const start = () => { if (autoPlay) void v.play().catch(() => {}) }
    import('hls.js').then(({ default: Hls }) => {
      if (!live) return
      // hls.js first (where the browser supports it) so learners can pick the quality; plain HLS for older iPhones.
      if (Hls.isSupported()) {
        const h = new Hls({ capLevelToPlayerSize: false })
        h.loadSource(src)
        h.attachMedia(v)
        h.on(Hls.Events.MANIFEST_PARSED, (_e, d) => {
          setLevels(d.levels.map((l) => l.height))
          // Start sharp (720p, or the best there is below it) instead of hls.js's cautious lowest; Auto still drops on a weak connection.
          const hd = d.levels.map((l, i) => ({ h: l.height, i })).filter((x) => x.h <= 720).sort((a, b) => b.h - a.h)[0]
          if (hd) h.startLevel = hd.i
          start()
        })
        h.on(Hls.Events.LEVEL_SWITCHED, (_e, d) => setPlaying(h.levels[d.level]?.height ?? 0))
        h.on(Hls.Events.ERROR, (_e, d) => { if (d.fatal) setErr('The video stopped loading. Check your connection and reload.') })
        hls = h
        hlsRef.current = h
      } else if (v.canPlayType('application/vnd.apple.mpegurl')) {
        v.src = src
        start()
      } else setErr('This browser cannot play the video. Try Chrome or Safari.')
    })
    return () => { live = false; hls?.destroy(); hlsRef.current = null }
  }, [src, autoPlay])

  const skip = (d: number) => { const v = ref.current; if (v) v.currentTime = Math.max(0, Math.min((v.duration || 0) - 0.2, v.currentTime + d)) }
  const pick = (i: number) => { setLevel(i); if (hlsRef.current) hlsRef.current.currentLevel = i }
  const name = (h: number) => (h >= 1080 ? `${h}p Full HD` : h >= 720 ? `${h}p HD` : `${h}p`)

  return (
    <div className="ov">
      <div className="video" onContextMenu={(e) => e.preventDefault()}>
        <video ref={ref} className="own-video" controls playsInline controlsList="nodownload noremoteplayback" disablePictureInPicture aria-label={title} onEnded={onEnd}
          onKeyDown={(e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); skip(-10) } if (e.key === 'ArrowRight') { e.preventDefault(); skip(10) } }} />
        {s.user && <span className="wm" aria-hidden="true">{s.user.email}</span>}
        {err && <p className="own-err" role="alert">{err}</p>}
      </div>
      <div className="vbar">
        <button type="button" onClick={() => skip(-10)} aria-label="Back 10 seconds">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
          <span>10s</span>
        </button>
        <button type="button" onClick={() => skip(10)} aria-label="Forward 10 seconds">
          <span>10s</span>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 4v5h-5" /></svg>
        </button>
        {levels.length > 0 && (
          <label className="vbar-q">
            <span>Quality</span>
            <select value={level} onChange={(e) => pick(Number(e.target.value))}>
              <option value={-1}>Auto{level === -1 && playing ? ` (${playing}p)` : ''}</option>
              {levels.map((h, i) => ({ h, i })).sort((a, b) => b.h - a.h).map(({ h, i }) => <option key={i} value={i}>{name(h)}</option>)}
            </select>
          </label>
        )}
      </div>
    </div>
  )
}

/** Shown while a lesson has no video uploaded yet. Lets you test the whole learning flow. */
function Placeholder({ title, sub, minutes, thumb, onEnd }: { title: string; sub: string; minutes: number; thumb: Thumb | null; onEnd: () => void }) {
  const total = minutes * 60
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)
  const ended = useRef(false)
  const end = useCallback(onEnd, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT((x) => Math.min(total, x + 15)), 250)
    return () => clearInterval(id)
  }, [playing, total])
  useEffect(() => {
    if (t >= total && !ended.current) { ended.current = true; setPlaying(false); end() }
  }, [t, total, end])
  return (
    <div className="video" onContextMenu={(e) => e.preventDefault()}>
      {thumb && <svg className="v-art" viewBox={thumb.vb} aria-hidden="true"><path d={thumb.d} /></svg>}
      <div className="v-title">{title}</div>
      <div className="v-sub">{sub}</div>
      <span className="v-lock">Streaming only. Downloads are disabled.</span>
      <div className="v-bar">
        <button className="v-play" onClick={() => setPlaying((x) => !x)} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg> : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>}
        </button>
        <div className="v-track" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setT(((e.clientX - r.left) / r.width) * total) }}><i style={{ width: `${(t / total) * 100}%` }} /></div>
        <span className="v-time">{mmss(t)} / {mmss(total)}</span>
      </div>
    </div>
  )
}

function Comments({ lessonId }: { lessonId: string }) {
  const [text, setText] = useState('')
  const [list, setList] = useState<{ id: number; name: string; avatar: string | null; text: string; created_at: string }[]>([])
  const [err, setErr] = useState('')
  useEffect(() => {
    fetch(`/api/lessons/${lessonId}/comments`, { cache: 'no-store' }).then((r) => r.json()).then((j) => setList(j.comments ?? []))
  }, [lessonId])
  return (
    <div>
      <form className="cmt-form" onSubmit={async (e) => {
        e.preventDefault()
        if (!text.trim()) return
        const j = await api<{ comments: typeof list }>(`/api/lessons/${lessonId}/comments`, 'POST', { text })
        if (j.error) return setErr(j.error)
        setErr(''); setText(''); setList(j.comments)
      }}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Share a thought or review about this lesson" aria-label="Comment" />
        <button className="btn btn-ink">Post</button>
      </form>
      {err && <p className="verify-res bad">{err}</p>}
      {list.length === 0 && <p style={{ color: 'var(--mute)', marginTop: 10 }}>No comments on this lesson yet. Be the first.</p>}
      {list.map((m) => (
        <div className="cmt" key={m.id}>
          <Avatar name={m.name} src={m.avatar} />
          <p><strong>{m.name}</strong> <small>{new Date(m.created_at.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small><br />{m.text}</p>
        </div>
      ))}
    </div>
  )
}

function Community({ title, slug, ready }: { title: string; slug: string; ready: boolean }) {
  return (
    <div>
      <p>Not sure about something in this lesson? Ask in the Telegram group for <strong>{title}</strong>. Anyone in the group can answer, and you can answer too.</p>
      <p className="note" style={{ margin: '14px 0' }}><strong>Strict rule.</strong> This group is only for questions and answers about this course. Posting anything unrelated will get you permanently removed.</p>
      {ready ? <a className="btn btn-gold btn-lg" href={`/api/community/${slug}`} target="_blank" rel="noopener noreferrer">Join the Telegram group</a> : <p>The group link will appear here once it has been added.</p>}
    </div>
  )
}

function Quiz({ c, m, onNext }: { c: Course; m: Module; onNext?: () => void }) {
  const s = useStore()
  const [ans, setAns] = useState<Record<number, number>>({})
  const [res, setRes] = useState<{ score: number; passed: boolean; passMark: number; answers: number[] } | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const best = s.quiz[m.id]
  const submit = async () => {
    setBusy(true); setErr('')
    const j = await actions.submitQuiz(m.id, m.quiz.map((_, i) => ans[i]))
    setBusy(false)
    if (j.error) return setErr(j.error)
    setRes({ score: j.score, passed: j.passed, passMark: j.passMark, answers: j.answers })
  }
  return (
    <div className="quiz-box">
      <h2>Module Assessment Quiz: {m.title}</h2>
      <p className="note quiz-rules"><strong>Before you start.</strong> {m.quiz.length} questions. The pass mark is {c.passMark}%. Retakes are unlimited and your best score counts.{best ? ` Your best score so far: ${best.score}%.` : ''}</p>
      {m.quiz.map((q, qi) => (
        <fieldset key={q.id ?? qi} className="quiz-q" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend><h3>{qi + 1}. {q.q}</h3></legend>
          {q.options.map((o, oi) => {
            const cls = res ? (oi === res.answers[qi] ? ' ok' : ans[qi] === oi ? ' bad' : '') : ''
            return (
              <label key={oi} className={`opt${cls}`}>
                <input type="radio" name={`q${qi}`} disabled={!!res} checked={ans[qi] === oi} onChange={() => setAns({ ...ans, [qi]: oi })} />
                {o}
              </label>
            )
          })}
        </fieldset>
      ))}
      {err && <p className="verify-res bad" role="alert">{err}</p>}
      {!res ? (
        <p style={{ marginTop: 22 }}>
          <button className="btn btn-gold btn-lg" disabled={busy || Object.keys(ans).length < m.quiz.length} onClick={submit}>{busy ? 'Marking…' : 'Submit answers'}</button>
        </p>
      ) : (
        <div className={`result${res.passed ? ' pass' : ''}`}>
          <strong>{res.score}%</strong>
          <p>{res.passed ? `You passed. The pass mark is ${res.passMark}%.` : `Below the ${res.passMark}% pass mark. Review the lessons and try again.`}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-ghost" onClick={() => { setAns({}); setRes(null) }}>Retake quiz</button>
            {onNext && <button className="btn btn-ink" onClick={onNext}>Continue</button>}
          </div>
        </div>
      )}
    </div>
  )
}
