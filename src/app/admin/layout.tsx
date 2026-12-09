import { redirect } from 'next/navigation'
import { AdminShell } from '@/components/admin/AdminShell'
import { currentUser } from '@/server/auth'

export const metadata = { title: { default: 'Admin', template: '%s · Admin' }, robots: { index: false } }
export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await currentUser()
  if (!u) redirect('/login?next=/admin')
  if (u.role !== 'admin') redirect('/dashboard')
  return <AdminShell name={u.name}>{children}</AdminShell>
}
