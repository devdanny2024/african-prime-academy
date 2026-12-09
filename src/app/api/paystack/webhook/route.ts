import crypto from 'node:crypto'
import { fulfil } from '@/server/payments'

export async function POST(req: Request) {
  const raw = await req.text()
  const key = process.env.PAYSTACK_SECRET_KEY
  if (!key) return new Response('not configured', { status: 503 })
  const mac = crypto.createHmac('sha512', key).update(raw).digest('hex')
  const sig = req.headers.get('x-paystack-signature') ?? ''
  if (sig.length !== mac.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(mac))) return new Response('bad signature', { status: 401 })
  const evt = JSON.parse(raw) as { event: string; data: { reference: string; amount: number } }
  if (evt.event === 'charge.success') fulfil(evt.data.reference, evt.data.amount)
  return new Response('ok')
}
