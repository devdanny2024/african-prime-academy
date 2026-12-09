import { Dashboard } from '@/components/Dashboard'
import { countryThumb } from '@/lib/geo'
import { getCourses } from '@/server/queries'

export const metadata = { title: 'My learning' }
export const dynamic = 'force-dynamic'

export default function DashboardPage() {
  const courses = getCourses()
  const thumbs = Object.fromEntries(courses.map((c) => [c.slug, countryThumb(c.country)]))
  return <Dashboard courses={courses} thumbs={thumbs} />
}
