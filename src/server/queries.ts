import 'server-only'
import crypto from 'node:crypto'
import { all, get, run, tx } from './db'
import type { Bundle, Course, Instructor, Module } from '@/data/courses'

type CourseRow = {
  slug: string; title: string; tagline: string; category: Course['category']; instructor_id: string; country: string
  price: number; was: number | null; rating: number; reviews_count: number; students_seed: number; level: Course['level']
  pass_mark: number; telegram: string; outcomes: string; updated: string; published: number; intro_ref: string | null; thumb: string | null; enrolled: number; instructor_name: string
}

const COURSE_SQL = `SELECT c.*, (SELECT COUNT(*) FROM enrollments e WHERE e.course_slug = c.slug) AS enrolled, (SELECT name FROM instructors i WHERE i.id = c.instructor_id) AS instructor_name FROM courses c`

function modulesOf(slug: string, opts: { answers?: boolean; video?: boolean }): Module[] {
  return all<{ id: string; title: string }>('SELECT id,title FROM modules WHERE course_slug=? ORDER BY position', slug).map((m) => ({
    id: m.id,
    title: m.title,
    lessons: all<{ id: string; title: string; minutes: number; materials: string; video_provider: string; video_ref: string }>('SELECT * FROM lessons WHERE module_id=? ORDER BY position', m.id).map((l) => ({
      id: l.id,
      title: l.title,
      minutes: l.minutes,
      materials: JSON.parse(l.materials) as string[],
      ...(opts.video ? { videoProvider: l.video_provider, videoRef: l.video_ref } : {}),
    })),
    quiz: all<{ id: number; q: string; options: string; answer: number }>('SELECT id,q,options,answer FROM questions WHERE module_id=? ORDER BY position', m.id).map((q) => ({
      id: q.id,
      q: q.q,
      options: JSON.parse(q.options) as string[],
      ...(opts.answers ? { answer: q.answer } : {}),
    })),
  }))
}

function shape(r: CourseRow, opts: { answers?: boolean; video?: boolean }): Course & { introRef?: string | null } {
  return {
    slug: r.slug, title: r.title, tagline: r.tagline, category: r.category, instructor: r.instructor_id, country: r.country,
    price: r.price, was: r.was ?? undefined, rating: r.rating, reviews: r.reviews_count, students: r.students_seed + r.enrolled,
    level: r.level, passMark: r.pass_mark, telegram: opts.video ? r.telegram : '', instructorName: r.instructor_name, outcomes: JSON.parse(r.outcomes), updated: r.updated,
    published: !!r.published, thumb: r.thumb, intro: r.intro_ref && /^[a-f0-9]{20}$/.test(r.intro_ref) ? r.intro_ref : null, modules: modulesOf(r.slug, opts), ...(opts.video ? { introRef: r.intro_ref } : {}),
  }
}

export function getCourses(opts: { admin?: boolean } = {}): Course[] {
  const rows = all<CourseRow>(`${COURSE_SQL} ${opts.admin ? '' : 'WHERE c.published = 1'} ORDER BY c.created_at, c.rowid`)
  return rows.map((r) => shape(r, { answers: opts.admin, video: opts.admin }))
}

export function getCourse(slug: string, opts: { admin?: boolean } = {}) {
  const r = get<CourseRow>(`${COURSE_SQL} WHERE c.slug = ?`, slug)
  if (!r || (!r.published && !opts.admin)) return undefined
  return shape(r, { answers: opts.admin, video: opts.admin })
}

export function getInstructors(): Instructor[] {
  return all<Instructor>('SELECT id,name,title,country,bio,photo FROM instructors ORDER BY name')
}
export const getInstructor = (id: string) => get<Instructor>('SELECT id,name,title,country,bio,photo FROM instructors WHERE id=?', id)

export function getBundles(opts: { admin?: boolean } = {}): (Bundle & { published: boolean })[] {
  return all<{ slug: string; title: string; blurb: string; price: number; published: number }>(`SELECT * FROM bundles ${opts.admin ? '' : 'WHERE published=1'} ORDER BY rowid`).map((b) => ({
    slug: b.slug, title: b.title, blurb: b.blurb, price: b.price, published: !!b.published,
    courses: all<{ course_slug: string }>('SELECT course_slug FROM bundle_courses WHERE bundle_slug=? ORDER BY position', b.slug).map((x) => x.course_slug),
  }))
}

export type CertRow = { no: string; slug: string; name: string; date: string; score: number; revoked?: boolean }

export function learning(userId: number) {
  const enrolled = all<{ course_slug: string }>('SELECT course_slug FROM enrollments WHERE user_id=? ORDER BY created_at', userId).map((x) => x.course_slug)
  const done: Record<string, string[]> = {}
  all<{ course_slug: string; lesson_id: string }>(
    `SELECT m.course_slug, p.lesson_id FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id JOIN modules m ON m.id=l.module_id WHERE p.user_id=?`, userId,
  ).forEach((r) => (done[r.course_slug] ??= []).push(r.lesson_id))
  const quiz: Record<string, { score: number; passed: boolean }> = {}
  all<{ module_id: string; best_score: number; passed: number }>('SELECT module_id,best_score,passed FROM quiz_results WHERE user_id=?', userId).forEach((r) => (quiz[r.module_id] = { score: r.best_score, passed: !!r.passed }))
  const certs: Record<string, CertRow> = {}
  all<{ no: string; course_slug: string; name: string; issued_at: string; score: number }>('SELECT * FROM certificates WHERE user_id=? AND revoked=0', userId).forEach((c) => (certs[c.course_slug] = { no: c.no, slug: c.course_slug, name: c.name, date: c.issued_at, score: c.score }))
  // Only whether a group exists. The link itself stays on the server (see /api/community/[slug]).
  const telegram: Record<string, boolean> = {}
  enrolled.forEach((slug) => { telegram[slug] = !!get<{ telegram: string }>('SELECT telegram FROM courses WHERE slug=?', slug)?.telegram })
  return { enrolled, done, quiz, certs, telegram }
}

export const isEnrolled = (userId: number, slug: string) => !!get('SELECT 1 x FROM enrollments WHERE user_id=? AND course_slug=?', userId, slug)

export function enroll(userId: number, slugs: string[], source: string, amountEach: number, reference: string | null) {
  tx(() => slugs.forEach((s) => run('INSERT OR IGNORE INTO enrollments (user_id,course_slug,source,amount,reference) VALUES (?,?,?,?,?)', userId, s, source, amountEach, reference)))
}

function newCertNo(): string {
  for (;;) {
    const no = `APA-${new Date().getFullYear()}-${crypto.randomInt(100000, 999999)}`
    if (!get('SELECT 1 x FROM certificates WHERE no=?', no)) return no
  }
}

/** Issues a certificate once every lesson is done and every quiz passed. */
export function maybeIssueCertificate(userId: number, slug: string): CertRow | null {
  const existing = get<{ no: string; name: string; issued_at: string; score: number; revoked: number }>('SELECT * FROM certificates WHERE user_id=? AND course_slug=?', userId, slug)
  if (existing) return existing.revoked ? null : { no: existing.no, slug, name: existing.name, date: existing.issued_at, score: existing.score }
  const lessons = all<{ id: string }>('SELECT l.id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_slug=?', slug)
  const modules = all<{ id: string }>('SELECT id FROM modules WHERE course_slug=?', slug)
  if (!lessons.length || !modules.length) return null
  const done = (get<{ c: number }>('SELECT COUNT(*) c FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id JOIN modules m ON m.id=l.module_id WHERE p.user_id=? AND m.course_slug=?', userId, slug) ?? { c: 0 }).c
  const q = all<{ best_score: number; passed: number }>('SELECT r.best_score, r.passed FROM quiz_results r JOIN modules m ON m.id=r.module_id WHERE r.user_id=? AND m.course_slug=?', userId, slug)
  // Modules with no questions do not need a quiz
  const needQuiz = all<{ id: string }>('SELECT m.id FROM modules m WHERE m.course_slug=? AND EXISTS (SELECT 1 FROM questions q WHERE q.module_id=m.id)', slug).length
  if (done < lessons.length || q.filter((x) => x.passed).length < needQuiz) return null
  const avg = q.length ? Math.round(q.reduce((a, b) => a + b.best_score, 0) / q.length) : 100
  const user = get<{ name: string }>('SELECT name FROM users WHERE id=?', userId)!
  const no = newCertNo()
  run('INSERT INTO certificates (no,user_id,course_slug,name,score) VALUES (?,?,?,?,?)', no, userId, slug, user.name, avg)
  return { no, slug, name: user.name, date: new Date().toISOString().slice(0, 10), score: avg }
}

export function findCertificate(no: string) {
  const c = get<{ no: string; course_slug: string; name: string; issued_at: string; score: number; revoked: number }>('SELECT * FROM certificates WHERE no=? COLLATE NOCASE', no.trim())
  return c ? { no: c.no, slug: c.course_slug, name: c.name, date: c.issued_at, score: c.score, revoked: !!c.revoked } : undefined
}

export function reviewsOf(slug: string) {
  return all<{ name: string; avatar: string | null; rating: number; text: string; created_at: string }>('SELECT u.name, u.avatar, r.rating, r.text, r.created_at FROM reviews r JOIN users u ON u.id=r.user_id WHERE r.course_slug=? ORDER BY r.created_at DESC LIMIT 20', slug)
}

export function commentsOf(lessonId: string) {
  return all<{ id: number; name: string; avatar: string | null; text: string; created_at: string }>('SELECT c.id, u.name, u.avatar, c.text, c.created_at FROM comments c JOIN users u ON u.id=c.user_id WHERE c.lesson_id=? AND c.hidden=0 ORDER BY c.id DESC LIMIT 100', lessonId)
}

export function audit(adminId: number, action: string, detail?: unknown) {
  run('INSERT INTO audit (admin_id,action,detail) VALUES (?,?,?)', adminId, action, detail ? JSON.stringify(detail) : null)
}
