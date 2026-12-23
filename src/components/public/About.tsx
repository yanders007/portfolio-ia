import { GraduationCap, Trophy, Shield, Download } from 'lucide-react'
import type { Profile } from '@/lib/types'

const blocks = [
  {
    icon: GraduationCap,
    title: 'Formation',
    lines: [
      'Licence 3 — Informatique de gestion, ENEAM / Université d’Abomey-Calavi (UAC), Bénin',
      'CS50’s Introduction to Artificial Intelligence with Python — Harvard (en ligne)',
      'Formations continues : machine learning, deep learning audio, développement Android',
    ],
  },
  {
    icon: Trophy,
    title: 'Réalisations',
    lines: [
      'Challenge Zindi « BENIN Fongbe Tonal ASR » : modèle de reconnaissance vocale frugal pour le fongbe, langue tonale peu dotée en données (276e / 421 équipes)',
      'Huawei ICT Competition 2026-2027 — piste Cloud, inscription confirmée (Afrique du Nord)',
      'Applications Android publiées sur GitHub : Qoriva (chat IA), Actually (Jetpack Compose)',
    ],
  },
  {
    icon: Shield,
    title: 'Cybersécurité',
    lines: [
      'Pratique offensive quotidienne sur TryHackMe (équipe HexGuard) et HackTheBox',
      'Advent of Cyber 2026 : progression régulière, rooms offensives gratuites terminées chaque jour',
      'BJ SEC Christmas CTF 2026 — équipe HexGuard',
    ],
  },
]

export default function About({ profile }: { profile: Profile | null }) {
  return (
    <section id="apropos" style={{ padding: '6rem 1.5rem', maxWidth: '1100px', margin: '0 auto' }}>
      <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
        À propos
      </p>
      <h2 className="section-title" style={{ color: 'var(--text)', marginBottom: '1rem' }}>
        Anderson Yabi, Cotonou
      </h2>
      <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, maxWidth: '760px', marginBottom: '1.5rem', fontSize: '1.02rem' }}>
        Je suis étudiant en informatique de gestion à l’ENEAM (UAC) et je me spécialise en
        ingénierie IA : entraîner des modèles utiles avec peu de données et peu de moyens,
        comme la reconnaissance vocale pour le fongbe. Je développe aussi des applications
        mobiles Android et je pratique la cybersécurité offensive en compétition.
        Mon objectif : un master en intelligence artificielle, puis construire des produits
        IA adaptés au contexte africain.
      </p>
      <a href="/cv-anderson-yabi.pdf" download className="btn-primary"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.85rem 1.6rem', marginBottom: '3rem', textDecoration: 'none' }}>
        <Download size={16} /> Télécharger mon CV (PDF)
      </a>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px,100%), 1fr))', gap: '1.25rem' }}>
        {blocks.map(({ icon: Icon, title, lines }) => (
          <div key={title} className="card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <Icon size={20} style={{ color: 'var(--accent)' }} />
              <h3 style={{ color: 'var(--text)', fontSize: '1.05rem', fontWeight: 700 }}>{title}</h3>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {lines.map((l) => (
                <li key={l} style={{ color: 'var(--text-muted)', lineHeight: 1.65, fontSize: '0.94rem', paddingLeft: '1rem', position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 0, color: 'var(--accent)' }}>•</span>
                  {l}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {profile?.email && (
        <p style={{ marginTop: '2rem', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Contact direct :{' '}
          <a href={`mailto:${profile.email}`} style={{ color: 'var(--accent)', fontWeight: 600 }}>{profile.email}</a>
          {' · '}Cotonou, Bénin
        </p>
      )}
    </section>
  )
}
