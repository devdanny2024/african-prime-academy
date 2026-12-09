import { notFound } from 'next/navigation'
import { Checkout } from '@/components/Checkout'
import { getBundles, getCourse } from '@/server/queries'

export const metadata = { title: 'Checkout' }
export const dynamic = 'force-dynamic'

export default async function CheckoutPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ type?: string }> }) {
  const { slug } = await params
  const { type } = await searchParams
  if (type === 'bundle') {
    const b = getBundles().find((x) => x.slug === slug)
    if (!b) notFound()
    return <Checkout type="bundle" slug={slug} title={b.title} price={b.price} count={b.courses.length} />
  }
  const c = getCourse(slug)
  if (!c) notFound()
  return <Checkout type="course" slug={slug} title={c.title} price={c.price} count={1} />
}
