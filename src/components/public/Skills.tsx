import type { Skill } from '@/lib/types'

// Grille simple et lisible : compétences groupées par domaine, sans scores auto-évalués.
export default function Skills({ skills }: { skills: Skill[] }) {
  if (!skills.length) return null
  const groups = new Map<string, string[]>()
  for (const s of skills) {
    const cat = s.category || 'Autres'
    if (!groups.has(cat)) groups.set(cat, [])
    if (!groups.get(cat)!.includes(s.name)) groups.get(cat)!.push(s.name)
  }
  return (
    <section id="skills" style={{ padding: '6rem 1.5rem', background: 'var(--bg-secondary)' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
          Compétences
        </p>
        <h2 className="section-title" style={{ color: 'var(--text)', marginBottom: '2.5rem' }}>
          Ce que je sais faire
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px,100%), 1fr))', gap: '1.25rem' }}>
          {Array.from(groups.entries()).map(([cat, names]) => (
            <div key={cat} className="card" style={{ padding: '1.75rem' }}>
              <h3 style={{ color: 'var(--text)', fontSize: '1.02rem', fontWeight: 700, marginBottom: '1rem' }}>{cat}</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {names.map((n) => (
                  <span key={n} style={{
                    padding: '0.45rem 0.9rem', borderRadius: '999px', fontSize: '0.9rem',
                    background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text)',
                  }}>{n}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
