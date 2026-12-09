import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Catalog } from '@/components/Catalog'
import { countryThumb } from '@/lib/geo'
import { getCourses } from '@/server/queries'

export const metadata: Metadata = { title: 'All courses' }
export const dynamic = 'force-dynamic'

export default function CoursesPage() {
  const courses = getCourses()
  const thumbs = Object.fromEntries(courses.map((c) => [c.slug, countryThumb(c.country)]))
  return (
    <div className="page">
      <div className="page-head">
        <h1>All courses</h1>
        <p>Search and start. Every course comes with lifetime access, Module Assessment Quizzes and a certificate.</p>
      </div>
      <Suspense fallback={null}>
        <Catalog courses={courses} thumbs={thumbs} />
      </Suspense>
    </div>
  )
}
