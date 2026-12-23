'use client'
import { useState } from 'react'
import { Send, Github, Linkedin } from 'lucide-react'
import type { Profile } from '@/lib/types'

export default function Contact({ profile }: { profile: Profile | null }) {
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const email = profile?.email ?? ''
    const subject = encodeURIComponent(data.get('subject') as string ?? 'Contact depuis le portfolio')
    const body = encodeURIComponent(`Nom: ${data.get('name')}\nE-mail: ${data.get('email')}\n\n${data.get('message')}`)
    window.open(`mailto:${email}?subject=${subject}&body=${body}`)
    setSent(true)
    setTimeout(() => setSent(false), 3000)
  }

  return (
    <section id="contact" style={{ padding: '6rem 1.5rem', background: 'var(--bg-secondary)' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
          Contact
        </p>
        <h2 className="section-title" style={{ color: 'var(--text)', marginBottom: '0.75rem' }}>
          Travaillons ensemble
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', lineHeight: 1.7 }}>
          Je suis ouvert à de nouvelles opportunités — un projet, un stage, ou juste une discussion technique. N'hésitez pas. Vous pouvez aussi m'écrire directement à{' '}
          {profile?.email && <a href={`mailto:${profile.email}`} style={{ color: 'var(--accent)', fontWeight: 600 }}>{profile.email}</a>}.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 500, marginBottom: '0.4rem' }}>Nom</label>
              <input name="name" required className="input" placeholder="Votre nom" />
            </div>
            <div>
              <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 500, marginBottom: '0.4rem' }}>Votre e-mail</label>
              <input name="email" type="email" required className="input" placeholder="vous@exemple.com" />
            </div>
          </div>
          <div>
            <div>
              <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 500, marginBottom: '0.4rem' }}>Sujet</label>
              <input name="subject" className="input" placeholder="Sujet du message" />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 500, marginBottom: '0.4rem' }}>Message</label>
            <textarea
              name="message"
              required
              rows={5}
              className="input"
              placeholder="Votre message…"
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
            />
          </div>
          <button
            type="submit"
            className="btn-primary"
            style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.75rem' }}
          >
            <Send size={15} />
            {sent ? 'Client mail ouvert ✓' : 'Envoyer le message'}
          </button>
        </form>

        {/* Social */}
        <div style={{ marginTop: '3rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          {profile?.github_url && (
            <a href={profile.github_url} target="_blank" rel="noreferrer"
              style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', textDecoration: 'none', padding: '0.5rem 1rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '999px', transition: 'all 0.2s' }}>
              <Github size={16} /> GitHub
            </a>
          )}
          {profile?.linkedin_url && (
            <a href={profile.linkedin_url} target="_blank" rel="noreferrer"
              style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', textDecoration: 'none', padding: '0.5rem 1rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '999px', transition: 'all 0.2s' }}>
              <Linkedin size={16} /> LinkedIn
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
