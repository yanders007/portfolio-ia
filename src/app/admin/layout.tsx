import { redirect } from 'next/navigation'
import { getAdminUser } from '@/lib/admin'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Seul le compte ADMIN_EMAIL accède à l'admin, pas n'importe quel connecté.
  const user = await getAdminUser()

  if (!user) redirect('/admin/login')

  return <>{children}</>
}
