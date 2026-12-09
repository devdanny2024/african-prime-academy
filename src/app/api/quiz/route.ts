import { all, get, run } from '@/server/db'
import { isEnrolled, maybeIssueCertificate, learning } from '@/server/queries'
import { body, handler, HttpError, ok, requireUser, str } from '@/server/http'

export const POST = handler(async (req: Request) => {
  const u = await requireUser()
  const b = await body<{ moduleId: string; answers: number[] }>(req)
  const moduleId = str(b.moduleId, 120)
  const m = get<{ course_slug: string }>('SELECT course_slug FROM modules WHERE id=?', moduleId)
  if (!m) throw new HttpError(404, 'Module not found.')
  if (!isEnrolled(u.id, m.course_slug)) throw new HttpError(403, 'Enrol in this course first.')
  const qs = all<{ id: number; answer: number }>('SELECT id,answer FROM questions WHERE module_id=? ORDER BY position', moduleId)
  if (!qs.length) throw new HttpError(400, 'This module has no quiz.')
  if (!Array.isArray(b.answers) || b.answers.length !== qs.length) throw new HttpError(400, 'Answer every question.')
  const correct = qs.map((q, i) => b.answers[i] === q.answer)
  const score = Math.round((correct.filter(Boolean).length / qs.length) * 100)
  const passMark = get<{ pass_mark: number }>('SELECT pass_mark FROM courses WHERE slug=?', m.course_slug)!.pass_mark
  const prev = get<{ best_score: number; attempts: number }>('SELECT best_score,attempts FROM quiz_results WHERE user_id=? AND module_id=?', u.id, moduleId)
  const best = Math.max(score, prev?.best_score ?? 0)
  run('INSERT INTO quiz_results (user_id,module_id,best_score,passed,attempts) VALUES (?,?,?,?,1) ON CONFLICT(user_id,module_id) DO UPDATE SET best_score=?, passed=?, attempts=attempts+1', u.id, moduleId, best, best >= passMark ? 1 : 0, best, best >= passMark ? 1 : 0)
  const cert = maybeIssueCertificate(u.id, m.course_slug)
  return ok({ score, passed: score >= passMark, passMark, correct, answers: qs.map((q) => q.answer), learning: learning(u.id), cert })
})
