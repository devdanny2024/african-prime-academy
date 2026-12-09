import { get } from '@/server/db'
import { createReset, mailEnabled, mailReset } from '@/server/reset'
import { body, handler, limit, ok, str } from '@/server/http'

// Same answer whether or not the account exists.
export const POST = handler(async (req: Request) => {
  const email = str((await body(req)).email, 200).toLowerCase()
  limit('forgot:' + email, 4, 15 * 60_000)
  limit('forgot-ip:' + (req.headers.get('x-forwarded-for') ?? 'local'), 12, 15 * 60_000)
  if (!mailEnabled()) return ok({ emailed: false })
  const u = get<{ id: number }>('SELECT id FROM users WHERE email=?', email)
  if (u) await mailReset(email, createReset(u.id, 60))
  return ok({ emailed: true })
})
