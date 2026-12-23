'use client'
import { useEffect, useState } from 'react'
import { Moon, Sun, Menu, X } from 'lucide-react'

export default function Navbar({ name }: { name: string }) {
  const [scrolled, setScrolled] = useState(false)
  const [dark, setDark] = useState(false)
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'))
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.toggle('dark')
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
    setDark(isDark)
  }

  const scrollTo = (id: string) => {
    setOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  const links: [string, string][] = [
    ['À propos', 'apropos'], ['Projets', 'projets'], ['Compétences', 'skills'],
    ['Formations', 'certificates'], ['Contact', 'contact'],
  ]

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 40,
        transition: 'all 0.3s ease',
        background: scrolled
          ? 'rgba(var(--bg-raw, 251,251,253), 0.82)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(20px) saturate(180%)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(20px) saturate(180%)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
      }}
    >
      <div style={{
        position: 'absolute', top: 0, left: 0, height: '2px',
        width: `${progress * 100}%`,
        background: 'linear-gradient(90deg, var(--accent), #38bdf8, #d4af37)',
        transition: 'width 0.1s linear', zIndex: 1,
      }} />
      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '0 1.5rem',
          height: '72px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Logo / Nom */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{
            fontWeight: 800,
            fontSize: '1.45rem',
            color: 'var(--text)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            letterSpacing: '-0.02em',
          }}
        >
          {name}
        </button>

        {/* Links */}
        <div className="nav-links" style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
          {['projets', 'compétences', 'certifications', 'contact'].map((s) => (
            <button
              key={s}
              onClick={() => scrollTo(s === 'compétences' ? 'skills' : s === 'certifications' ? 'certificates' : s)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-muted)',
                fontSize: '0.85rem',
                fontWeight: 500,
                padding: '0.4rem 0.75rem',
                borderRadius: '999px',
                transition: 'color 0.2s, background 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--text)'
                e.currentTarget.style.background = 'var(--bg-secondary)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--text-muted)'
                e.currentTarget.style.background = 'transparent'
              }}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}

          {/* Theme toggle */}
          <button
            className="theme-btn"
            onClick={toggleTheme}
            title="Changer le thème"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '999px',
              width: '56px',
              height: '56px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              marginLeft: '0.5rem',
              transition: 'all 0.2s ease',
            }}
          >
            {dark ? <Sun size={23} /> : <Moon size={23} />}
          </button>
          <button
            className="hamburger-btn"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            style={{
              display: 'none', background: 'var(--bg-secondary)',
              border: '1px solid var(--border)', borderRadius: '999px',
              width: '56px', height: '56px', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer',
              color: 'var(--text)', marginLeft: '0.35rem',
            }}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="mobile-menu" style={{
          background: 'var(--bg)', borderBottom: '1px solid var(--border)',
          padding: '0.75rem 1.5rem 1.25rem', display: 'flex',
          flexDirection: 'column', gap: '0.25rem',
        }}>
          {links.map(([label, id], i) => (
            <button key={id} onClick={() => scrollTo(id)} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              textAlign: 'left', padding: '0.7rem 0.25rem',
              fontSize: '1.05rem', fontWeight: 600, color: 'var(--text)',
              borderBottom: i < links.length - 1 ? '1px solid var(--border)' : 'none',
              display: 'flex', gap: '0.75rem', alignItems: 'baseline',
            }}>
              <span style={{ color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 800 }}>
                0{i + 1}
              </span>
              {label}
            </button>
          ))}
        </div>
      )}
    </nav>
  )
}
