import { all } from '@/server/db'
import { handler, ok, requireAdmin } from '@/server/http'

export const dynamic = 'force-dynamic'
export const GET = handler(async () => {
  await requireAdmin()
  return ok({
    users: all(`SELECT u.id,u.name,u.email,u.role,u.suspended,u.created_at,
      (SELECT COUNT(*) FROM enrollments e WHERE e.user_id=u.id) AS courses,
      (SELECT COUNT(*) FROM certificates c WHERE c.user_id=u.id AND c.revoked=0) AS certificates
      FROM users u ORDER BY u.created_at DESC LIMIT 500`),
  })
})
