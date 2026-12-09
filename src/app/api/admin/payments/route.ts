import { all } from '@/server/db'
import { handler, ok, requireAdmin } from '@/server/http'

export const dynamic = 'force-dynamic'
export const GET = handler(async () => {
  await requireAdmin()
  return ok({ payments: all('SELECT p.reference,p.amount,p.status,p.target_type,p.target_slug,p.created_at,u.name,u.email FROM payments p JOIN users u ON u.id=p.user_id ORDER BY p.created_at DESC LIMIT 500') })
})
