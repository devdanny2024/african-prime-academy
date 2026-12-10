import { currentUser } from '@/server/auth'
import { settlePending } from '@/server/payments'
import { learning } from '@/server/queries'
import { handler, ok } from '@/server/http'

export const dynamic = 'force-dynamic'

export const GET = handler(async () => {
  const user = await currentUser()
  if (user) await settlePending(user.id) // only calls Paystack when this user has an unpaid-looking order from the last 3 days
  return ok({ user, learning: user ? learning(user.id) : null })
})
