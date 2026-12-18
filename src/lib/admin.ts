import { createClient } from '@/lib/supabase-server'

// « Connecté » ne veut pas dire « admin » : seul le compte dont l'e-mail
// correspond à ADMIN_EMAIL (variable d'environnement serveur) est admin.
// Si ADMIN_EMAIL n'est pas défini, tout est refusé (fermé par défaut).
export async function getAdminUser() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  if (!adminEmail) return null

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) return null
  if (user.email.trim().toLowerCase() !== adminEmail) return null
  return user
}
