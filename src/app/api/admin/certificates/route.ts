import { all } from '@/server/db'
import { handler, ok, requireAdmin } from '@/server/http'

export const dynamic = 'force-dynamic'
export const GET = handler(async () => {
  await requireAdmin()
  return ok({ certificates: all('SELECT c.no,c.name,c.score,c.issued_at,c.revoked,co.title AS course FROM certificates c JOIN courses co ON co.slug=c.course_slug ORDER BY c.issued_at DESC, c.rowid DESC LIMIT 500') })
})
