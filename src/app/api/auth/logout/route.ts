import { endSession } from '@/server/auth'
import { handler, ok } from '@/server/http'

export const POST = handler(async () => {
  await endSession()
  return ok()
})
