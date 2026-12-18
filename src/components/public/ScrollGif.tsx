'use client'
import { useEffect, useRef } from 'react'

// Section immersive façon projet Itachi : en scrollant, le GIF
// apparaît, tient l'écran, puis devient progressivement transparent
// pour laisser voir la suite du site.
export default function ScrollGif() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const veilRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let ticking = false
    const update = () => {
      ticking = false
      const wrap = wrapRef.current, img = imgRef.current, veil = veilRef.current
      if (!wrap || !img || !veil) return
      const rect = wrap.getBoundingClientRect()
      const total = wrap.offsetHeight - window.innerHeight
      const p = Math.max(0, Math.min(1, -rect.top / Math.max(total, 1)))
      // 0→0.25 : apparition · 0.25→0.6 : plein écran · 0.6→1 : transparence
      const fadeIn = Math.min(1, p / 0.25)
      const fadeOut = p > 0.6 ? 1 - (p - 0.6) / 0.4 : 1
      img.style.opacity = String(Math.min(fadeIn, fadeOut))
      img.style.transform = `scale(${1.12 - p * 0.12})`
      veil.style.opacity = String(1 - Math.min(fadeIn, fadeOut))
    }
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update) }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div ref={wrapRef} style={{ height: '260vh', position: 'relative' }} aria-hidden="true">
      <div style={{
        position: 'sticky', top: 0, height: '100vh', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <img
          ref={imgRef}
          src="/itachi-eyes.gif"
          alt=""
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            objectFit: 'cover', opacity: 0, willChange: 'opacity, transform',
          }}
        />
        {/* Voile qui s'efface quand le GIF est plein, revient à la fin */}
        <div ref={veilRef} style={{
          position: 'absolute', inset: 0, background: 'var(--bg)',
          opacity: 1, pointerEvents: 'none',
        }} />
      </div>
    </div>
  )
}
