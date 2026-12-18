'use client'
import { useState } from 'react'
import { ChevronDown, Award, X, ExternalLink, Shield } from 'lucide-react'
import type { Certificate } from '@/lib/types'

const INITIAL_COUNT = 3

export default function Certificates({ certificates }: { certificates: Certificate[] }) {
  const [showAll, setShowAll] = useState(false)
  const [viewing, setViewing] = useState<Certificate | null>(null)
  const [viewUrl, setViewUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const visible = showAll ? certificates : certificates.slice(0, INITIAL_COUNT)
  const hasMore = certificates.length > INITIAL_COUNT

  const openViewer = async (cert: Certificate) => {
    setViewing(cert)
    setViewUrl(null)
    setLoading(true)
    try {
      const res = await fetch(`/api/view/${cert.id}`)
      const data = await res.json()
      setViewUrl(data.url)
    } catch {
      setViewUrl(null)
    } finally {
      setLoading(false)
    }
  }

  if (!certificates.length) return null

  return (
    <>
      <section id="certificates" style={{ padding: '6rem 1.5rem', maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '3rem' }}>
          <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
            Certifications & Diplômes
          </p>
          <h2 className="section-title" style={{ color: 'var(--text)' }}>
            Mes accréditations
          </h2>
        </div>

        {/* Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))', gap: '1.25rem' }}>
          {visible.map((cert, i) => (
            <CertCard key={cert.id} cert={cert} top={i === 0 && !showAll} onView={() => openViewer(cert)} />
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
              {showAll ? 'Réduire' : `${certificates.length - INITIAL_COUNT} autres certifications`}
              <ChevronDown size={16} style={{ transform: showAll ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />
            </button>
          </div>
        )}
      </section>

      {/* Modal viewer */}
      {viewing && (
        <div
          className="modal-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) { setViewing(null); setViewUrl(null) } }}
        >
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '860px',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 24px 80px rgba(0,0,0,0.4)',
            }}
          >
            {/* Modal header */}
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontWeight: 700, color: 'var(--text)', fontSize: '1rem' }}>{viewing.title}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{viewing.issuer}{viewing.issue_date ? ` · ${new Date(viewing.issue_date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })}` : ''}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {/* Mention lecture seule */}
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)', fontSize: '0.75rem', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '999px', padding: '0.25rem 0.6rem' }}>
                  <Shield size={12} /> Lecture seule
                </span>
                {viewUrl && (
                  <a href={viewUrl} target="_blank" rel="noreferrer" title="Ouvrir en plein écran"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                    <ExternalLink size={15} />
                  </a>
                )}
                <button
                  onClick={() => { setViewing(null); setViewUrl(null) }}
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)' }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Contenu du fichier */}
            <div style={{ flexGrow: 1, overflow: 'hidden', background: 'var(--bg-secondary)', position: 'relative', minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {loading && (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
                  Chargement…
                </div>
              )}
              {!loading && viewUrl && viewing.file_type === 'image' && (
                <div style={{ width: '100%', height: '100%', overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                  {/* Image non téléchargeable : on bloque le clic droit et le glisser */}
                  <img
                    src={viewUrl}
                    alt={viewing.title}
                    onContextMenu={(e) => e.preventDefault()}
                    draggable={false}
                    style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: '8px', userSelect: 'none', pointerEvents: 'none' }}
                  />
                </div>
              )}
              {!loading && viewUrl && viewing.file_type === 'pdf' && (
                <iframe
                  src={`${viewUrl}#toolbar=0&navpanes=0&scrollbar=1`}
                  style={{ width: '100%', height: '70vh', border: 'none' }}
                  title={viewing.title}
                />
              )}
              {!loading && !viewUrl && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Fichier non disponible</p>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  )
}

function CertCard({ cert, top, onView }: { cert: Certificate; top: boolean; onView: () => void }) {
  const date = cert.issue_date
    ? new Date(cert.issue_date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'short' })
    : null

  return (
    <div
      className="card"
      style={{
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        ...(top && { borderColor: 'rgba(99,102,241,0.3)', background: 'linear-gradient(135deg, var(--bg-card), rgba(99,102,241,0.04))' }),
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, var(--accent), #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Award size={20} color="white" />
        </div>
      </div>

      <div>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)', letterSpacing: '-0.01em', marginBottom: '0.25rem' }}>{cert.title}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{cert.issuer}{date ? ` · ${date}` : ''}</p>
      </div>

      {cert.description && (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.5 }}>{cert.description}</p>
      )}

      {cert.file_path && (
        <button
          onClick={onView}
          className="btn-secondary"
          style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', padding: '0.4rem 0.9rem' }}
        >
          <ExternalLink size={13} /> Voir le document
        </button>
      )}
    </div>
  )
}
