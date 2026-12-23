'use client'
import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import type { Profile, Skill } from '@/lib/types'

// ── Carte de joueur paysage (style FIFA) ─────────────────────────────
// Recto : photo + GPA à gauche, hexagone radar à droite.
// Verso (toucher pour retourner) : fiche détaillée des compétences.
// Tout est calculé depuis les compétences en base.

const AXES = [
  { key: 'ia', label: 'IA', match: /ia|machine learning|ml|intelligence/i },
  { key: 'cyber', label: 'CYBER', match: /cyber|sécurité|security|offens/i },
  { key: 'web', label: 'WEB', match: /web|backend|next|react|typescript|javascript|node/i },
  { key: 'mobile', label: 'MOBILE', match: /mobile|android|kotlin|compose|flutter/i },
  { key: 'data', label: 'DATA', match: /données|data|sql|supabase|postgres|oracle|base/i },
  { key: 'sys', label: 'SYSTÈMES', match: /système|linux|outil|git|devops|réseau/i },
] as const

function axisValues(skills: Skill[]) {
  return AXES.map((axis) => {
    const matched = skills.filter(
      (s) => axis.match.test(s.category) || axis.match.test(s.name))
    const value = matched.length
      ? Math.round(matched.reduce((a, s) => a + s.level, 0) / matched.length)
      : 35
    return { ...axis, value }
  })
}

function Radar({ axes }: { axes: ReturnType<typeof axisValues> }) {
  const cx = 150, cy = 138, R = 88
  const point = (i: number, r: number) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)] as const
  }
  const polygon = (r: number) => axes.map((_, i) => point(i, r).join(',')).join(' ')
  const shape = axes.map((a, i) => point(i, (R * a.value) / 100).join(',')).join(' ')
  return (
    <svg viewBox="0 0 300 276" style={{ width: '100%', maxWidth: '330px', display: 'block', margin: '0 auto' }}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={polygon(R * f)} fill="none"
          stroke="rgba(212,175,55,0.35)" strokeWidth="1" />
      ))}
      {axes.map((_, i) => {
        const [x, y] = point(i, R)
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(212,175,55,0.35)" />
      })}
      <polygon points={shape} fill="rgba(212,175,55,0.35)"
        stroke="#d4af37" strokeWidth="2.5" strokeLinejoin="round" />
      {axes.map((a, i) => {
        const [x, y] = point(i, (R * a.value) / 100)
        return <circle key={a.key} cx={x} cy={y} r="3.5" fill="#fff" stroke="#b8860b" strokeWidth="1.5" />
      })}
      {axes.map((a, i) => {
        const [x, y] = point(i, R + 24)
        return (
          <text key={a.key} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
            fill="#f5e7bd" fontSize="12" fontWeight="800" letterSpacing="0.05em">
            {a.label} {a.value}
          </text>
        )
      })}
    </svg>
  )
}

export default function Skills({ skills, profile }: { skills: Skill[]; profile: Profile | null }) {
  const [flipped, setFlipped] = useState(false)
  if (!skills.length) return null

  const axes = axisValues(skills)
  const overall = Math.round(axes.reduce((a, x) => a + x.value, 0) / axes.length)
  const gpa = profile?.gpa ?? Math.round((overall / 25) * 10) / 10
  const top = [...axes].sort((a, b) => b.value - a.value)
  const position = `${top[0].label} · ${top[1].label}`
  const name = profile?.name ?? 'Développeur'
  const categories = Array.from(new Set(skills.map((s) => s.category)))
  const levelLabel = (l: number) =>
    l >= 85 ? 'Expert' : l >= 65 ? 'Avancé' : l >= 40 ? 'Intermédiaire' : 'Notions'

  const face: React.CSSProperties = {
    position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden', borderRadius: '24px',
    overflow: 'hidden', display: 'flex', flexDirection: 'column',
  }

  return (
    <section id="skills" style={{ padding: '6rem 1.5rem', background: 'var(--bg-secondary)' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
            Compétences
          </p>
          <h2 className="section-title" style={{ color: 'var(--text)' }}>Mon arsenal technique</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.75rem', fontSize: '0.92rem' }}>
            <RotateCw size={14} style={{ verticalAlign: '-2px' }} /> Touche la carte pour la retourner et voir le détail
          </p>
        </div>

        <div
          onClick={() => setFlipped(!flipped)}
          className="player-card"
          style={{ width: 'min(820px, 100%)', height: '440px', margin: '0 auto', perspective: '1400px', cursor: 'pointer' }}
          role="button" aria-label="Retourner la carte de compétences"
        >
          <div style={{
            position: 'relative', width: '100%', height: '100%',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.8s cubic-bezier(0.4, 0.1, 0.2, 1)',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}>
            {/* ── RECTO paysage : image gauche, hexagone droite ── */}
            <div style={{
              ...face,
              background: 'linear-gradient(120deg, #111111 0%, #1c1917 55%, #292524 100%)',
              color: '#f5f0e1', padding: '1.75rem',
              boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
              border: '1px solid rgba(212,175,55,0.6)',
            }}>
              <div className="player-card-front" style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: '1.5rem', alignItems: 'center', flexGrow: 1, minHeight: 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.7rem' }}>
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={name}
                      className="player-photo" style={{ width: '150px', height: '150px', borderRadius: '22px', objectFit: 'cover', border: '3px solid #d4af37' }} />
                  ) : (
                    <div style={{ width: '150px', height: '150px', borderRadius: '22px', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem', fontWeight: 800 }}>
                      {name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.02em' }}>{name}</div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.14em', color: '#d4af37' }}>{position}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <div>
                      <div className="player-gpa" style={{ fontSize: '2.6rem', fontWeight: 800, lineHeight: 1 }}>{gpa.toFixed(1)}</div>
                      <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.14em', color: '#d4af37' }}>GPA / 4.0</div>
                    </div>
                    <span style={{ fontSize: '0.75rem', background: 'rgba(212,175,55,0.18)', borderRadius: '999px', padding: '0.2rem 0.7rem', fontWeight: 600 }}>
                      🇧🇯 BÉNIN
                    </span>
                  </div>
                </div>

                <div>
                  <Radar axes={axes} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#d4af37', fontWeight: 600, marginTop: '0.75rem' }}>
                <span>{skills.length} compétences</span>
                <span>Classe : {overall >= 80 ? 'Élite' : overall >= 65 ? 'Avancé' : overall >= 50 ? 'Confirmé' : 'En progression'}</span>
              </div>
            </div>

            {/* ── VERSO : fiche détaillée ── */}
            <div style={{
              ...face,
              transform: 'rotateY(180deg)',
              background: 'linear-gradient(140deg, #0c0a09 0%, #1c1917 100%)',
              color: '#f5f0e1', padding: '1.75rem',
              boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
              border: '1px solid rgba(212,175,55,0.55)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.35rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                <span style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', fontSize: '1.1rem' }}>{name}</span>
                <span style={{ color: '#d4af37', fontWeight: 800 }}>GPA {gpa.toFixed(1)}</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: '#a8a29e', marginBottom: '1rem' }}>
                Classe : <strong style={{ color: '#f5f0e1' }}>{position}</strong>
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))', gap: '0.45rem', marginBottom: '1.1rem' }}>
                {axes.map((a) => (
                  <div key={a.key} style={{ background: 'rgba(212,175,55,0.1)', borderRadius: '10px', padding: '0.45rem 0.7rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ fontWeight: 700, letterSpacing: '0.05em' }}>{a.label}</span>
                    <span style={{ color: '#d4af37', fontWeight: 800 }}>{a.value}</span>
                  </div>
                ))}
              </div>

              <div className="player-card-back-cols" style={{ overflowY: 'auto', flexGrow: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 2rem', alignContent: 'start', paddingRight: '0.25rem' }}>
                {categories.map((cat) => (
                  <div key={cat} style={{ marginBottom: '0.9rem' }}>
                    <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#d4af37', marginBottom: '0.35rem' }}>{cat}</p>
                    {skills.filter((s) => s.category === cat).map((s) => (
                      <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', padding: '0.22rem 0', borderBottom: '1px solid rgba(212,175,55,0.15)' }}>
                        <span>{s.name}</span>
                        <span style={{ color: '#a8a29e' }}>{levelLabel(s.level)} · <strong style={{ color: '#f5f0e1' }}>{s.level}</strong></span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#78716c', marginTop: '0.75rem' }}>
                Touche pour revenir au recto
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
