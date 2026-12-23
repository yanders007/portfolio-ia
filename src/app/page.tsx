import { createClient } from '@/lib/supabase-server'
import Navbar from '@/components/public/Navbar'
import Hero from '@/components/public/Hero'
import About from '@/components/public/About'
import Projects from '@/components/public/Projects'
import Skills from '@/components/public/Skills'
import Certificates from '@/components/public/Certificates'
import Contact from '@/components/public/Contact'
import Footer from '@/components/public/Footer'
import MotionBackground from '@/components/public/MotionBackground'

export const revalidate = 60 // Revalide toutes les 60s (ISR)

export default async function PortfolioPage() {
  const supabase = await createClient()

  const [
    { data: profile },
    { data: projects },
    { data: skills },
    { data: certificates },
  ] = await Promise.all([
    supabase.from('profile').select('*').single(),
    supabase.from('projects').select('*').order('relevance_score', { ascending: false }),
    supabase.from('skills').select('*').order('relevance_score', { ascending: false }),
    // Les certificats incomplets (analyse IA échouée) restent invisibles
    // du public tant qu'ils ne sont pas remplis.
    supabase.from('certificates').select('*')
      .neq('title', 'Certificat à compléter')
      .order('relevance_score', { ascending: false }),
  ])

  return (
    <main style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <MotionBackground />
      <Navbar name={profile?.name ?? 'Portfolio'} />
      <Hero profile={profile} />
      <About profile={profile} />
      <Projects projects={projects ?? []} />
      <Skills skills={skills ?? []} profile={profile} />
      <Certificates certificates={(certificates ?? []).filter((c) => c.title !== 'Certificat à compléter').slice(0, 4)} />
      <Contact profile={profile} />
      <Footer name={profile?.name ?? 'Dev'} />
    </main>
  )
}
