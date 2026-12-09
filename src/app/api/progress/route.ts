import { get, run } from '@/server/db'
import { isEnrolled, maybeIssueCertificate, learning } from '@/server/queries'
import { body, handler, HttpError, ok, requireUser, str } from '@/server/http'

export const POST = handler(async (req: Request) => {
  const u = await requireUser()
  const b = await body(req)
  const lessonId = str(b.lessonId, 120)
  const l = get<{ course_slug: string }>('SELECT m.course_slug FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=?', lessonId)
  if (!l) throw new HttpError(404, 'Lesson not found.')
  if (!isEnrolled(u.id, l.course_slug)) throw new HttpError(403, 'Enrol in this course first.')
  if (b.done === false) run('DELETE FROM lesson_progress WHERE user_id=? AND lesson_id=?', u.id, lessonId)
  else run('INSERT OR IGNORE INTO lesson_progress (user_id,lesson_id) VALUES (?,?)', u.id, lessonId)
  const cert = maybeIssueCertificate(u.id, l.course_slug)
  return ok({ learning: learning(u.id), cert })
})
