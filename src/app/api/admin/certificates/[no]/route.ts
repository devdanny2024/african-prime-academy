import { run } from '@/server/db'
import { audit } from '@/server/queries'
import { body, handler, ok, requireAdmin } from '@/server/http'

export const PATCH = handler(async (req: Request, ctx: { params: Promise<{ no: string }> }) => {
  const a = await requireAdmin()
  const no = decodeURIComponent((await ctx.params).no)
  const revoked = !!(await body(req)).revoked
  run('UPDATE certificates SET revoked=? WHERE no=?', revoked ? 1 : 0, no)
  audit(a.id, revoked ? 'certificate.revoke' : 'certificate.restore', { no })
  return ok()
})
