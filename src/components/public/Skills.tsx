'use client'
import { useState, useEffect, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Skill } from '@/lib/types'

const INITIAL_COUNT = 8

export default function Skills({ skills }: { skills: Skill[] }) {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? skills : skills.slice(0, INITIAL_COUNT)
  const hasMore = skills.length > INITIAL_COUNT

  // Grouper par catégorie (en respectant l'ordre de score)
  const categories = Array.from(new Set(visible.map((s) => s.category)))

  if (!skills.length) return null

  return (
    <section
      id="skills"
      style={{ padding: '6rem 1.5rem', background: 'var(--bg-secondary)' }}
    >
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '3rem' }}>
          <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
            Compétences
          </p>
          <h2 className="section-title" style={{ color: 'var(--text)' }}>
            Mon arsenal technique
          </h2>
        </div>

        {/* Par catégorie */}
        {categories.map((cat) => {
          const catSkills = visible.filter((s) => s.category === cat)
          return (
            <div key={cat} style={{ marginBottom: '2.5rem' }}>
              <h3 style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '1rem' }}>
                {cat}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.75rem' }}>
                {catSkills.map((skill) => (
                  <SkillBar key={skill.id} skill={skill} />
                ))}
              </div>
            </div>
          )
        })}

        {/* Voir plus */}
        {hasMore && (
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <button
              onClick={() => setShowAll(!showAll)}
              className="btn-ghost"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              {showAll ? 'Réduire' : `${skills.length - INITIAL_COUNT} autres compétences`}
              <ChevronDown size={16} style={{ transform: showAll ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

function SkillBar({ skill }: { skill: Skill }) {
  const [filled, setFilled] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setFilled(skill.level); observer.disconnect() } },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [skill.level])

  const label =
    skill.level >= 85 ? 'Expert' :
    skill.level >= 65 ? 'Avancé' :
    skill.level >= 40 ? 'Intermédiaire' : 'Notions'

  return (
    <div ref={ref} className="card" style={{ padding: '1rem 1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text)' }}>{skill.name}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600 }}>{label}</span>
      </div>
      <div className="skill-bar-track">
        <div className="skill-bar-fill" style={{ width: `${filled}%` }} />
      </div>
    </div>
  )
}
