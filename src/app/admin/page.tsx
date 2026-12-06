import { createClient, createAdminSupabase } from '@/lib/supabase-server'
import AdminDashboard from '@/components/admin/AdminDashboard'

export default async function AdminPage() {
  const supabase = await createClient()
  const admin = createAdminSupabase()

  const [
    { data: profile },
    { data: projects },
    { data: skills },
    { data: certs },
  ] = await Promise.all([
    admin.from('profile').select('*').single(),
    admin.from('projects').select('*').order('relevance_score', { ascending: false }),
    admin.from('skills').select('*').order('relevance_score', { ascending: false }),
    admin.from('certificates').select('*').order('relevance_score', { ascending: false }),
  ])

  const { data: { user } } = await supabase.auth.getUser()

  return (
    <AdminDashboard
      profile={profile}
      projects={projects ?? []}
      skills={skills ?? []}
      certificates={certs ?? []}
      userEmail={user?.email ?? ''}
    />
  )
}
