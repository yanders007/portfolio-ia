'use client'
import { useEffect, useRef } from 'react'
import { Github, Linkedin, Mail, Twitter } from 'lucide-react'
import type { Profile } from '@/lib/types'

interface Props { profile: Profile | null }

export default function Hero({ profile }: Props) {
  const name = profile?.name ?? 'Développeur'
  const greetRef = useRef<HTMLSpanElement>(null)

  // Effet typewriter sur le mot qui change
  useEffect(() => {
    const words = ['des logiciels.', 'des systèmes sécurisés.', "de l'IA."]
    let wi = 0, ci = 0, deleting = false
    const span = greetRef.current
    if (!span) return
    const tick = () => {
      const word = words[wi]
      if (!deleting) {
        span.textContent = word.slice(0, ++ci)
        if (ci === word.length) { deleting = true; setTimeout(tick, 1800); return }
      } else {
        span.textContent = word.slice(0, --ci)
        if (ci === 0) { deleting = false; wi = (wi + 1) % words.length }
      }
      setTimeout(tick, deleting ? 55 : 95)
    }
    const t = setTimeout(tick, 800)
    return () => clearTimeout(t)
  }, [])

  return (
    <section
      id="hero"
      className="hero-bg hero-section"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '6rem 1.5rem 4rem',
      }}
    >
      <div className="blob blob-1" aria-hidden="true" />
      <div className="blob blob-2" aria-hidden="true" />
      <div style={{ width: '100%', maxWidth: '900px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Avatar + badge */}
        <div className="animate-fade-up" style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={name}
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid var(--border)',
              }}
            />
          ) : (
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent), #38bdf8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.75rem',
                fontWeight: 700,
                color: 'white',
                flexShrink: 0,
              }}
            >
              {name.charAt(0)}
            </div>
          )}
          <span
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '999px',
              padding: '0.3rem 0.85rem',
              fontSize: '0.82rem',
              fontWeight: 500,
              color: 'var(--text-muted)',
            }}
          >
            🚀 Disponible pour de nouvelles opportunités
          </span>
        </div>

        <p className="hero-job-title" style={{ color: 'var(--accent)', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', fontSize: '0.95rem', marginBottom: '0.75rem' }}>
          Ingénieur IA
        </p>
        {/* Headline */}
        <h1
          className="animate-fade-up delay-100 headline"
          style={{ color: 'var(--text)', marginBottom: '0.75rem' }}
        >
          Bonjour, je suis<br />
          <span>
            {name.split('').map((ch, i) => (
              <span key={i} className="hero-letter" data-i={i}
                style={{
                  display: 'inline-block', willChange: 'transform, opacity',
                  background: 'linear-gradient(135deg, var(--accent), #38bdf8)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </span>
        </h1>

        {/* Typewriter */}
        <p
          className="animate-fade-up delay-200 subheadline"
          style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}
        >
          Je construis{' '}
          <span
            ref={greetRef}
            style={{
              color: 'var(--accent)',
              borderRight: '2px solid var(--accent)',
              paddingRight: '2px',
            }}
          />
        </p>

        {/* Description */}
        <p
          className="animate-fade-up delay-300"
          style={{
            color: 'var(--text-muted)',
            fontSize: 'clamp(1rem, 4vw, 1.08rem)',
            lineHeight: 1.75,
            maxWidth: '620px',
            marginBottom: '2rem',
          }}
        >
          Étudiant en L3 Informatique de gestion (UAC) à Cotonou, je construis des systèmes d'<strong style={{ color: 'var(--text)', fontWeight: 600 }}>intelligence artificielle</strong> utiles en Afrique — reconnaissance vocale pour les langues locales, applications mobiles, et une pratique régulière de la <strong style={{ color: 'var(--text)', fontWeight: 600 }}>cybersécurité offensive</strong>.
          Je conçois des solutions robustes, sécurisées et intelligentes — avec un souci constant pour la qualité du code et l'architecture.
        </p>

        {/* CTAs */}
        <div className="animate-fade-up delay-400" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
          <button
            className="btn-primary"
            onClick={() => document.getElementById('projets')?.scrollIntoView({ behavior: 'smooth' })}
            style={{ fontSize: '0.95rem', padding: '0.7rem 1.6rem' }}
          >
            Voir mes projets
          </button>
          <button
            className="btn-secondary"
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            style={{ fontSize: '0.95rem', padding: '0.7rem 1.6rem' }}
          >
            Me contacter
          </button>
        </div>

        {/* Social links */}
        <div className="animate-fade-up delay-400" style={{ display: 'flex', gap: '0.75rem' }}>
          {profile?.github_url && (
            <a href={profile.github_url} target="_blank" rel="noreferrer" title="GitHub" style={{ color: 'var(--text-muted)', display: 'flex', padding: '0.75rem', borderRadius: '50%', minWidth: '44px', minHeight: '44px', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)', border: '1px solid var(--border)', transition: 'all 0.2s' }}>
              <Github size={18} />
            </a>
          )}
          {profile?.linkedin_url && (
            <a href={profile.linkedin_url} target="_blank" rel="noreferrer" title="LinkedIn" style={{ color: 'var(--text-muted)', display: 'flex', padding: '0.75rem', borderRadius: '50%', minWidth: '44px', minHeight: '44px', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)', border: '1px solid var(--border)', transition: 'all 0.2s' }}>
              <Linkedin size={18} />
            </a>
          )}
          {profile?.twitter_url && (
            <a href={profile.twitter_url} target="_blank" rel="noreferrer" title="Twitter" style={{ color: 'var(--text-muted)', display: 'flex', padding: '0.75rem', borderRadius: '50%', minWidth: '44px', minHeight: '44px', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)', border: '1px solid var(--border)', transition: 'all 0.2s' }}>
              <Twitter size={18} />
            </a>
          )}
          {profile?.email && (
            <a href={`mailto:${profile.email}`} title="Email" style={{ color: 'var(--text-muted)', display: 'flex', padding: '0.75rem', borderRadius: '50%', minWidth: '44px', minHeight: '44px', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)', border: '1px solid var(--border)', transition: 'all 0.2s' }}>
              <Mail size={18} />
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
