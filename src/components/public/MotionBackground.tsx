'use client'
import { useEffect, useRef } from 'react'

// Fond vivant du site (skill ui_ux_pro_max : un seul style de motion,
// respect de prefers-reduced-motion) :
// - réseau de particules reliées (canvas, léger, pause onglet caché)
// - révélation douce des sections/cartes au scroll
export default function MotionBackground() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Révélation au scroll
    const targets = document.querySelectorAll('section > div, .card')
    targets.forEach((el) => el.classList.add('reveal'))
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('revealed'); io.unobserve(e.target) }
      }),
      { threshold: 0.08 }
    )
    targets.forEach((el) => io.observe(el))
    if (reduced) targets.forEach((el) => el.classList.add('revealed'))

    if (reduced) return () => io.disconnect()

    // Particules
    const canvas = ref.current
    if (!canvas) return () => io.disconnect()
    const ctx = canvas.getContext('2d')
    if (!ctx) return () => io.disconnect()

    let w = 0, h = 0, raf = 0, running = true
    const DPR = Math.min(window.devicePixelRatio || 1, 1.5)
    type P = { x: number; y: number; vx: number; vy: number; r: number; gold: boolean }
    let particles: P[] = []

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight
      canvas.width = w * DPR; canvas.height = h * DPR
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px'
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
      const count = window.innerWidth < 768 ? 18 : 36
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: 1.3 + Math.random() * 2.2, gold: Math.random() < 0.22,
      }))
    }
    resize()
    window.addEventListener('resize', resize)

    const dark = () => document.documentElement.classList.contains('dark')
    const LINK = 150

    // ── Souris / tactile : éclairs vers les particules proches ──
    const pointer = { x: -9999, y: -9999, active: false }
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true
    }
    const onLeave = () => { pointer.active = false }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)

    // Étincelles quand on survole un mot / lien / bouton / carte
    type Spark = { x: number; y: number; angle: number; len: number; life: number }
    const sparks: Spark[] = []
    let lastSpark = 0
    const onOver = (e: PointerEvent) => {
      const now = performance.now()
      if (now - lastSpark < 90) return
      const t = e.target as HTMLElement
      if (!t.closest('a, button, h1, h2, h3, .card, .hero-letter')) return
      lastSpark = now
      for (let i = 0; i < 7; i++) {
        sparks.push({
          x: e.clientX, y: e.clientY,
          angle: Math.random() * Math.PI * 2,
          len: 14 + Math.random() * 26, life: 1,
        })
      }
    }
    window.addEventListener('pointerover', onOver, { passive: true })

    // Éclair en zigzag entre deux points
    const bolt = (x1: number, y1: number, x2: number, y2: number, color: string, width: number) => {
      const segs = 5
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      for (let i = 1; i < segs; i++) {
        const t = i / segs
        const jitter = (Math.random() - 0.5) * 14
        ctx.lineTo(x1 + (x2 - x1) * t + jitter, y1 + (y2 - y1) * t + jitter)
      }
      ctx.lineTo(x2, y2)
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke()
    }

    // ── Scroll : les lettres du nom se détachent et tombent ──
    const letters = Array.from(document.querySelectorAll<HTMLElement>('.hero-letter'))
    let scrollTicking = false
    const onScroll = () => {
      if (scrollTicking) return
      scrollTicking = true
      requestAnimationFrame(() => {
        scrollTicking = false
        const p = Math.min(window.scrollY / 520, 1)
        letters.forEach((el, i) => {
          const local = Math.max(0, Math.min(1, p * 1.5 - i * 0.045))
          const ease = local * local
          const fall = ease * (150 + i * 22)
          const rot = ease * (i % 2 === 0 ? -1 : 1) * (12 + i * 5)
          el.style.transform = `translateY(${fall}px) rotate(${rot}deg)`
          el.style.opacity = String(1 - ease * 0.92)
        })
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    const tick = () => {
      if (!running) return
      ctx.clearRect(0, 0, w, h)
      const isDark = dark()
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.gold
          ? 'rgba(212,175,55,0.75)'
          : isDark ? 'rgba(125,211,252,0.9)' : 'rgba(37,99,235,0.65)'
        ctx.fill()
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j]
          const dx = a.x - b.x, dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 < LINK * LINK) {
            const alpha = (1 - Math.sqrt(d2) / LINK) * (isDark ? 0.45 : 0.3)
            ctx.beginPath()
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = a.gold || b.gold
              ? `rgba(212,175,55,${alpha})`
              : isDark ? `rgba(125,211,252,${alpha})` : `rgba(37,99,235,${alpha})`
            ctx.lineWidth = 1
            ctx.stroke()
          }
        }
      }
      // Éclairs curseur -> particules proches + attraction douce
      if (pointer.active) {
        for (const p of particles) {
          const dx = pointer.x - p.x, dy = pointer.y - p.y
          const d = Math.hypot(dx, dy)
          if (d < 150 && d > 1) {
            p.vx += (dx / d) * 0.012
            p.vy += (dy / d) * 0.012
            if (Math.random() < 0.55) {
              bolt(pointer.x, pointer.y, p.x, p.y,
                p.gold ? 'rgba(212,175,55,0.8)' : 'rgba(56,189,248,0.75)', 1.4)
            }
          }
        }
        // Halo au curseur
        const grad = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 90)
        grad.addColorStop(0, isDark ? 'rgba(56,189,248,0.14)' : 'rgba(37,99,235,0.10)')
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 90, 0, Math.PI * 2); ctx.fill()
      }
      // Étincelles de survol
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i]
        sp.life -= 0.09
        if (sp.life <= 0) { sparks.splice(i, 1); continue }
        const x2 = sp.x + Math.cos(sp.angle) * sp.len * (1.6 - sp.life)
        const y2 = sp.y + Math.sin(sp.angle) * sp.len * (1.6 - sp.life)
        bolt(sp.x, sp.y, x2, y2, `rgba(212,175,55,${sp.life})`, 1.6)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const onVis = () => {
      running = !document.hidden
      if (running) raf = requestAnimationFrame(tick)
      else cancelAnimationFrame(raf)
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      window.removeEventListener('scroll', onScroll)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
      io.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
    />
  )
}
