import { currentUser } from '@/server/auth'
import { learning } from '@/server/queries'
import { handler, ok } from '@/server/http'

export const dynamic = 'force-dynamic'

export const GET = handler(async () => {
  const user = await currentUser()
  return ok({ user, learning: user ? learning(user.id) : null })
})
