import { CourseEditor } from '@/components/admin/CourseEditor'
import countries from '@/data/geo-countries.json'
import { getInstructors } from '@/server/queries'
export const metadata = { title: 'New course' }
export const dynamic = 'force-dynamic'
export default function Page() { return <CourseEditor instructors={getInstructors()} countries={(countries.countries as { name: string }[]).map((c) => c.name).sort()} /> }
