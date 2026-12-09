import { getCertDesign, saveCertDesign } from '@/server/certDesign'
import { audit } from '@/server/queries'
import { body, handler, ok, requireAdmin } from '@/server/http'

export const dynamic = 'force-dynamic'

export const GET = handler(async () => {
  await requireAdmin()
  return ok({ design: getCertDesign() })
})
export const PUT = handler(async (req: Request) => {
  const a = await requireAdmin()
  saveCertDesign(await body(req))
  audit(a.id, 'certificate.design')
  return ok({ design: getCertDesign() })
})
