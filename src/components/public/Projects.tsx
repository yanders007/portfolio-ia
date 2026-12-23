'use client'
import { useState } from 'react'
import { Github, ExternalLink, ChevronDown } from 'lucide-react'
import type { Project } from '@/lib/types'

const INITIAL_COUNT = 4

export default function Projects({ projects }: { projects: Project[] }) {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? projects : projects.slice(0, INITIAL_COUNT)
  const hasMore = projects.length > INITIAL_COUNT

  if (!projects.length) return null

  return (
    <section
      id="projets"
      style={{ padding: '6rem 1.5rem', maxWidth: '1100px', margin: '0 auto' }}
    >
      {/* Header */}
      <div style={{ marginBottom: '3rem' }}>
        <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
          Projets
        </p>
        <h2 className="section-title" style={{ color: 'var(--text)' }}>
          Ce que j'ai construit
        </h2>
      </div>

      {/* Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))',
          gap: '1.25rem',
        }}
      >
        {visible.map((project, i) => (
          <ProjectCard key={project.id} project={project} featured={i === 0 && !showAll} />
        ))}
      </div>

      {/* Voir plus */}
      {hasMore && (
        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <button
            onClick={() => setShowAll(!showAll)}
            className="btn-ghost"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            {showAll ? 'Réduire' : projects.length - INITIAL_COUNT === 1 ? "Voir l'autre projet" : `Voir les ${projects.length - INITIAL_COUNT} autres projets`}
            <ChevronDown
              size={16}
              style={{ transform: showAll ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }}
            />
          </button>
        </div>
      )}
    </section>
  )
}

function ProjectCard({ project, featured }: { project: Project; featured?: boolean }) {
  return (
    <div
      className={featured ? 'card featured-card' : 'card'}
      style={{
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        ...(featured && {
          gridColumn: 'span 2',
          background: 'linear-gradient(135deg, var(--bg-card) 0%, rgba(99,102,241,0.05) 100%)',
          borderColor: 'rgba(99,102,241,0.2)',
        }),
      }}
    >
      {project.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.image_url} alt={project.title}
          style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: '14px', border: '1px solid var(--border)' }} />
      )}
      {featured && (
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)', background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.25)', borderRadius: '999px', padding: '0.2rem 0.6rem' }}>
            ⭐ Projet phare
          </span>
        </div>
      )}

      {/* Titre */}
      <h3 style={{ color: 'var(--text)', fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>
        {project.title}
      </h3>

      {/* Description */}
      {project.description && (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, flexGrow: 1 }}>
          {project.description}
        </p>
      )}

      {/* Tech stack */}
      {project.tech_stack?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          {project.tech_stack.map((t) => (
            <span key={t} className="tech-badge">{t}</span>
          ))}
        </div>
      )}

      {/* Links */}
      <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.25rem' }}>
        {project.github_url && (
          <a
            href={project.github_url}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost"
            style={{ fontSize: '0.82rem', padding: '0.4rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none', color: 'var(--text)' }}
          >
            <Github size={14} /> Code
          </a>
        )}
        {project.live_url && (
          <a
            href={project.live_url}
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
            style={{ fontSize: '0.82rem', padding: '0.4rem 0.9rem', display: 'flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}
          >
            <ExternalLink size={14} /> Live
          </a>
        )}
      </div>
    </div>
  )
}
