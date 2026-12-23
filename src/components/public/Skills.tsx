'use client'
import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import type { Profile, Skill } from '@/lib/types'

// La carte convenue : noir & or premium, paysage, photo à gauche,
// hexagone à droite, GPA / 4.0, retournement pour le détail RP.
const AXES: [string, RegExp][] = [
  ['IA', /machine learning|pytorch|langchain|rag|hugging|asr|llm|ia/i],
  ['CYBER', /sécurité|cyber|offensive/i],
  ['WEB', /next|react|typescript|javascript|web/i],
  ['MOBILE', /android|kotlin|compose|mobile/i],
  ['DATA', /sql|postgres|supabase|data/i],
  ['SYSTÈMES', /linux|git|système/i],
]

export default function Skills({ skills, profile }: { skills: Skill[]; profile: Profile | null }) {
  const [flipped, setFlipped] = useState(false)
  if (!skills.length) return null

  const values = AXES.map(([, re]) => {
    const m = skills.filter((s) => re.test(s.name) || re.test(s.category))
    return m.length ? Math.round(m.reduce((a, s) => a + s.level, 0) / m.length) : 35
  })
  const overall = Math.round(values.reduce((a, v) => a + v, 0) / values.length)
  const gpa = profile?.gpa ?? Math.round((overall / 25) * 10) / 10
  const top2 = AXES.map(([l], i) => [l, values[i]] as [string, number])
    .sort((a, b) => b[1] - a[1]).slice(0, 2).map(([l]) => l).join(' · ')
  const classe = overall >= 85 ? 'Élite' : overall >= 70 ? 'Avancé' : overall >= 55 ? 'Confirmé' : 'En progression'

  const cx = 160, cy = 150, R = 105
  const pt = (i: number, r: number) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`
  }
  const groups = new Map<string, Skill[]>()
  for (const s of skills) {
    if (!groups.has(s.category)) groups.set(s.category, [])
    groups.get(s.category)!.push(s)
  }

  return (
    <section id="skills" style={{ padding: '6rem 1.5rem', background: 'var(--bg-secondary)' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
          Compétences
        </p>
        <h2 className="section-title" style={{ color: 'var(--text)', marginBottom: '2.5rem' }}>
          Mon arsenal technique
        </h2>

        <div className="player-card" onClick={() => setFlipped(!flipped)}
          style={{ maxWidth: '860px', margin: '0 auto', height: '480px', perspective: '1400px', cursor: 'pointer' }}
          title="Cliquer pour retourner">
          <div style={{
            position: 'relative', width: '100%', height: '100%',
            transformStyle: 'preserve-3d', transition: 'transform 0.7s cubic-bezier(0.2,0.7,0.3,1)',
            transform: flipped ? 'rotateY(180deg)' : 'none',
          }}>
            {/* Recto */}
            <div className="player-card-front" style={{
              position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: '24px',
              background: 'linear-gradient(135deg,#0a0a0c 0%,#17171c 55%,#241d08 100%)',
              border: '1px solid rgba(212,175,55,0.55)', color: '#f5eeda',
              display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center',
              padding: '2rem', gap: '1rem', overflow: 'hidden',
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.55rem', textAlign: 'center' }}>
                {profile?.avatar_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.avatar_url} alt="Anderson Yabi" className="player-photo"
                    style={{ width: '150px', height: '150px', borderRadius: '22px', objectFit: 'cover', border: '3px solid #d4af37' }} />
                )}
                <div style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '0.04em' }}>YABI Anderson</div>
                <div style={{ color: '#d4af37', fontWeight: 700, fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Ingénieur IA</div>
                <div style={{ color: '#cbbd93', fontSize: '0.92rem' }}>L3 Informatique de gestion · UAC · Cotonou</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#9a8c66', fontSize: '0.82rem' }}>
                  <RotateCw size={13} /> Cliquer pour le détail
                </div>
              </div>
              <div>
                <svg viewBox="0 0 320 300" style={{ width: '100%', maxWidth: '340px', margin: '0 auto', display: 'block' }}>
                  {[1, 0.66, 0.33].map((f) => (
                    <polygon key={f} points={AXES.map((_, i) => pt(i, R * f)).join(' ')}
                      fill="none" stroke="rgba(212,175,55,0.35)" strokeWidth="1" />
                  ))}
                  <polygon points={values.map((v, i) => pt(i, (R * v) / 100)).join(' ')}
                    fill="rgba(212,175,55,0.35)" stroke="#d4af37" strokeWidth="2" />
                  {AXES.map(([label], i) => {
                    const a = (Math.PI / 3) * i - Math.PI / 2
                    return (
                      <text key={label} x={cx + (R + 26) * Math.cos(a)} y={cy + (R + 26) * Math.sin(a) + 4}
                        textAnchor="middle" fontSize="12" fontWeight="700" fill="#e8d9a8">
                        {label}
                      </text>
                    )
                  })}
                </svg>
              </div>
            </div>

            {/* Verso : détail RP */}
            <div style={{
              position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)',
              borderRadius: '24px', background: 'linear-gradient(135deg,#0a0a0c,#1c1808)',
              border: '1px solid rgba(212,175,55,0.55)', color: '#f5eeda', padding: '2rem', overflow: 'hidden',
            }}>
              <div style={{ fontWeight: 800, fontSize: '1.15rem', marginBottom: '1rem', color: '#d4af37' }}>
                Détail des compétences
              </div>
              <div className="player-card-back-cols" style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem 2rem',
                overflowY: 'auto', maxHeight: 'calc(100% - 4.5rem)', paddingRight: '0.5rem', paddingBottom: '1rem',
              }}>
                {Array.from(groups.entries()).map(([cat, list]) => (
                  <div key={cat}>
                    <div style={{ fontWeight: 700, color: '#e8d9a8', marginBottom: '0.35rem' }}>{cat}</div>
                    {list.map((s) => (
                      <div key={s.id} style={{ color: '#ddd2b2', fontSize: '1rem', padding: '0.3rem 0' }}>
                        • {s.name}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
