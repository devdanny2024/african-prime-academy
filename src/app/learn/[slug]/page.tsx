import { notFound } from 'next/navigation'
import { Player } from '@/components/Player'
import { countryThumb } from '@/lib/geo'
import { getCourse } from '@/server/queries'

export const dynamic = 'force-dynamic'

export default async function LearnPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCourse((await params).slug)
  if (!c) notFound()
  return <Player course={c} thumb={countryThumb(c.country)} />
}
