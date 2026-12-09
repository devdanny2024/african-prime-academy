import { all, get } from '@/server/db'
import { handler, ok, requireAdmin } from '@/server/http'

export const dynamic = 'force-dynamic'

export const GET = handler(async () => {
  await requireAdmin()
  const n = (sql: string) => (get<{ c: number }>(sql)?.c ?? 0)
  return ok({
    learners: n("SELECT COUNT(*) c FROM users WHERE role='learner'"),
    courses: n('SELECT COUNT(*) c FROM courses'),
    published: n('SELECT COUNT(*) c FROM courses WHERE published=1'),
    enrollments: n('SELECT COUNT(*) c FROM enrollments'),
    certificates: n('SELECT COUNT(*) c FROM certificates WHERE revoked=0'),
    revenue: n("SELECT COALESCE(SUM(amount),0) c FROM payments WHERE status='success'"),
    recent: all('SELECT p.reference, p.amount, p.target_slug, p.created_at, u.name FROM payments p JOIN users u ON u.id=p.user_id WHERE p.status=\'success\' ORDER BY p.created_at DESC LIMIT 8'),
    top: all('SELECT c.title, c.slug, COUNT(e.user_id) AS learners FROM courses c LEFT JOIN enrollments e ON e.course_slug=c.slug GROUP BY c.slug ORDER BY learners DESC LIMIT 5'),
    signups: all("SELECT date(created_at) d, COUNT(*) n FROM users WHERE role='learner' AND created_at >= date('now','-13 days') GROUP BY d ORDER BY d"),
  })
})
