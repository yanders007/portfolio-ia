'use client'
import { ArrowUp } from 'lucide-react'

export default function Footer({ name }: { name: string }) {
  const links: [string, string][] = [
    ['Projets', 'projets'], ['Compétences', 'skills'],
    ['Certifications', 'certificates'], ['Contact', 'contact'],
  ]
  return (
    <footer style={{ padding: '3rem 1.5rem 2.5rem', borderTop: '1px solid var(--border)' }}>
      <div style={{
        maxWidth: '1100px', margin: '0 auto', display: 'flex',
        flexWrap: 'wrap', gap: '1.5rem', justifyContent: 'space-between',
        alignItems: 'flex-start',
      }}>
        <div>
          <p style={{ fontWeight: 800, color: 'var(--text)', fontSize: '1.05rem' }}>{name}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.3rem' }}>
            Software Engineering · Cybersécurité · IA Engineering
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.8rem' }}>
            © {new Date().getFullYear()} {name} · Conçu avec passion · Tous droits réservés
          </p>
        </div>
        <nav style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
          {links.map(([label, id]) => (
            <button
              key={id}
              onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', fontSize: '0.88rem', fontWeight: 500, padding: 0,
              }}
            >
              {label}
            </button>
          ))}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Retour en haut"
            style={{
              background: 'var(--bg-secondary)', border: '1px solid var(--border)',
              borderRadius: '999px', width: '34px', height: '34px', display: 'flex',
              alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              color: 'var(--text)',
            }}
          >
            <ArrowUp size={15} />
          </button>
        </nav>
      </div>
    </footer>
  )
}
