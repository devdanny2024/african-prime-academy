import { all, run } from '@/server/db'
import { audit } from '@/server/queries'
import { body, handler, int, ok, requireAdmin } from '@/server/http'

export const dynamic = 'force-dynamic'
export const GET = handler(async () => {
  await requireAdmin()
  return ok({ comments: all('SELECT c.id,c.text,c.hidden,c.created_at,u.name,l.title AS lesson FROM comments c JOIN users u ON u.id=c.user_id JOIN lessons l ON l.id=c.lesson_id ORDER BY c.id DESC LIMIT 200') })
})
export const PATCH = handler(async (req: Request) => {
  const a = await requireAdmin()
  const b = await body(req)
  run('UPDATE comments SET hidden=? WHERE id=?', b.hidden ? 1 : 0, int(b.id))
  audit(a.id, 'comment.moderate', b)
  return ok()
})
