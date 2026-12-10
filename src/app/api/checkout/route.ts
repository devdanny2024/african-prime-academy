import { run } from '@/server/db'
import { getBundles, getCourse, isEnrolled } from '@/server/queries'
import { demoPaymentsAllowed, fulfil, newReference, paystack, paystackEnabled } from '@/server/payments'
import { body, handler, HttpError, ok, requireUser, str } from '@/server/http'

export const POST = handler(async (req: Request) => {
  const u = await requireUser()
  const b = await body(req)
  const type = b.type === 'bundle' ? 'bundle' : 'course'
  const slug = str(b.slug, 120)
  let price: number
  if (type === 'bundle') {
    const bundle = getBundles().find((x) => x.slug === slug)
    if (!bundle) throw new HttpError(404, 'Bundle not found.')
    price = bundle.price
  } else {
    const c = getCourse(slug)
    if (!c) throw new HttpError(404, 'Course not found.')
    if (isEnrolled(u.id, slug)) throw new HttpError(409, 'You already own this course.')
    price = c.price
  }
  const reference = newReference()
  run('INSERT INTO payments (reference,user_id,target_type,target_slug,amount) VALUES (?,?,?,?,?)', reference, u.id, type, slug, price)

  if (paystackEnabled()) {
    // Never the request's own address: behind the proxy that is an internal one the learner's browser cannot reach.
    const origin = process.env.APA_SITE_URL ?? process.env.APP_URL ?? new URL(req.url).origin
    const r = await paystack<{ data: { authorization_url: string } }>('/transaction/initialize', {
      method: 'POST',
      body: JSON.stringify({ email: u.email, amount: price * 100, reference, currency: 'NGN', callback_url: `${origin}/api/checkout/verify`, metadata: { type, slug, user: u.id } }),
    })
    return ok({ redirect: r.data.authorization_url })
  }
  if (!demoPaymentsAllowed()) throw new HttpError(503, 'Payments are not configured yet.')
  fulfil(reference)
  return ok({ demo: true, redirect: type === 'course' ? `/learn/${slug}` : '/dashboard' })
})

export const dynamic = 'force-dynamic'
