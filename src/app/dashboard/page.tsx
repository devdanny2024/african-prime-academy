import { Dashboard } from '@/components/Dashboard'
import { countryThumb } from '@/lib/geo'
import { currentUser } from '@/server/auth'
import { settlePending } from '@/server/payments'
import { getCourses } from '@/server/queries'

export const metadata = { title: 'My learning' }
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const u = await currentUser()
  if (u) await settlePending(u.id) // enrol anyone whose payment went through but who never returned from Paystack
  const courses = getCourses()
  const thumbs = Object.fromEntries(courses.map((c) => [c.slug, countryThumb(c.country)]))
  return <Dashboard courses={courses} thumbs={thumbs} />
}
