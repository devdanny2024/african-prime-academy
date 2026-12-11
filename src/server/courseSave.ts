import 'server-only'
import crypto from 'node:crypto'
import { all, get, run, tx } from './db'
import { HttpError, int, str } from './http'
import { imageName } from './images'

const CATS = ['tech', 'multimedia', 'business', 'creative', 'professional']
const LEVELS = ['Beginner', 'Intermediate', 'All levels']
const PROVIDERS = ['none', 'own', 'bunny', 'embed']

export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'course'
const uid = () => crypto.randomBytes(5).toString('hex')

type In = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

export function saveCourse(b: In, existingSlug?: string): string {
  const slug = existingSlug ?? slugify(str(b.title, 120))
  if (!existingSlug && get('SELECT 1 x FROM courses WHERE slug=?', slug)) throw new HttpError(409, 'A course with this title already exists.')
  const category = str(b.category, 30)
  if (!CATS.includes(category)) throw new HttpError(400, 'Pick a valid category.')
  const level = LEVELS.includes(b.level) ? b.level : 'Beginner'
  if (!get('SELECT 1 x FROM instructors WHERE id=?', str(b.instructor, 60))) throw new HttpError(400, 'Pick an instructor.')
  const telegram = typeof b.telegram === 'string' ? b.telegram.trim() : ''
  if (telegram && !/^https:\/\/(t\.me|telegram\.me)\//.test(telegram)) throw new HttpError(400, 'The Telegram link must start with https://t.me/')
  const outcomes = (Array.isArray(b.outcomes) ? b.outcomes : []).map((x: unknown) => String(x).trim()).filter(Boolean).slice(0, 12)
  const price = int(b.price, 0, 5_000_000)
  const was = b.was ? int(b.was, 0, 5_000_000) : null

  tx(() => {
    const vals = [str(b.title, 120), str(b.tagline, 200), category, b.instructor, str(b.country, 60), price, was, level, int(b.passMark ?? 70, 1, 100), telegram, JSON.stringify(outcomes), typeof b.updated === 'string' ? b.updated.slice(0, 40) : '', b.published === false ? 0 : 1, typeof b.introRef === 'string' ? b.introRef.trim() : null, imageName(b.thumb)] as (string | number | null)[]
    if (existingSlug) {
      run('UPDATE courses SET title=?,tagline=?,category=?,instructor_id=?,country=?,price=?,was=?,level=?,pass_mark=?,telegram=?,outcomes=?,updated=?,published=?,intro_ref=?,thumb=? WHERE slug=?', ...vals, slug)
    } else {
      run('INSERT INTO courses (title,tagline,category,instructor_id,country,price,was,level,pass_mark,telegram,outcomes,updated,published,intro_ref,thumb,slug) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', ...vals, slug)
    }

    // Sync modules/lessons/questions. Keep ids that still exist so learner progress is preserved.
    const mods: In[] = Array.isArray(b.modules) ? b.modules : []
    const keepMods: string[] = []
    const keepLessons: string[] = []
    mods.forEach((m, mi) => {
      const mid = m.id && get<{ course_slug: string }>('SELECT course_slug FROM modules WHERE id=?', m.id)?.course_slug === slug ? m.id : `${slug}-m${uid()}`
      keepMods.push(mid)
      if (get('SELECT 1 x FROM modules WHERE id=?', mid)) run('UPDATE modules SET title=?,position=? WHERE id=?', str(m.title, 120), mi, mid)
      else run('INSERT INTO modules (id,course_slug,title,position) VALUES (?,?,?,?)', mid, slug, str(m.title, 120), mi)
      ;(Array.isArray(m.lessons) ? m.lessons : []).forEach((l: In, li: number) => {
        const lid = l.id && get<{ module_id: string }>('SELECT module_id FROM lessons WHERE id=?', l.id) ? l.id : `${slug}-l${uid()}`
        keepLessons.push(lid)
        const provider = PROVIDERS.includes(l.videoProvider) ? l.videoProvider : 'none'
        const ref = typeof l.videoRef === 'string' ? l.videoRef.trim().slice(0, 300) : ''
        if (provider === 'embed' && ref && !ref.startsWith('https://')) throw new HttpError(400, `Lesson "${l.title}": an embed link must start with https://`)
        const mats = JSON.stringify((Array.isArray(l.materials) ? l.materials : []).map((x: unknown) => String(x).trim()).filter(Boolean))
        if (get('SELECT 1 x FROM lessons WHERE id=?', lid)) run('UPDATE lessons SET module_id=?,title=?,minutes=?,position=?,video_provider=?,video_ref=?,materials=? WHERE id=?', mid, str(l.title, 160), int(l.minutes ?? 10, 1, 600), li, provider, ref, mats, lid)
        else run('INSERT INTO lessons (id,module_id,title,minutes,position,video_provider,video_ref,materials) VALUES (?,?,?,?,?,?,?,?)', lid, mid, str(l.title, 160), int(l.minutes ?? 10, 1, 600), li, provider, ref, mats)
      })
      run('DELETE FROM questions WHERE module_id=?', mid)
      ;(Array.isArray(m.quiz) ? m.quiz : []).forEach((q: In, qi: number) => {
        const options = (Array.isArray(q.options) ? q.options : []).map((x: unknown) => String(x).trim()).filter(Boolean)
        if (options.length < 2) throw new HttpError(400, `Quiz in "${m.title}": each question needs at least two options.`)
        const answer = int(q.answer, 0, options.length - 1)
        run('INSERT INTO questions (module_id,position,q,options,answer) VALUES (?,?,?,?,?)', mid, qi, str(q.q, 300), JSON.stringify(options), answer)
      })
    })
    all<{ id: string }>('SELECT id FROM modules WHERE course_slug=?', slug).filter((m) => !keepMods.includes(m.id)).forEach((m) => run('DELETE FROM modules WHERE id=?', m.id))
    all<{ id: string }>('SELECT l.id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_slug=?', slug).filter((l) => !keepLessons.includes(l.id)).forEach((l) => run('DELETE FROM lessons WHERE id=?', l.id))
  })
  return slug
}
