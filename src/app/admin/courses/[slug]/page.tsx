import { notFound } from 'next/navigation'
import { CourseEditor } from '@/components/admin/CourseEditor'
import countries from '@/data/geo-countries.json'
import { getCourse, getInstructors } from '@/server/queries'
export const metadata = { title: 'Edit course' }
export const dynamic = 'force-dynamic'
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCourse((await params).slug, { admin: true })
  if (!c) notFound()
  return <CourseEditor key={c.slug} course={c} instructors={getInstructors()} countries={(countries.countries as { name: string }[]).map((x) => x.name).sort()} />
}
