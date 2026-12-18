'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-client'
import { Lock } from 'lucide-react'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    // Le lien e-mail peut arriver sous deux formes selon la config Supabase :
    // 1) ?code=... (PKCE) → échange explicite contre une session
    // 2) #access_token=...&refresh_token=... (implicite) → setSession manuel
    const init = async () => {
      const url = new URL(window.location.href)
      const code = url.searchParams.get('code')
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) { setReady(true); return }
      }
      const hash = new URLSearchParams(window.location.hash.slice(1))
      const access = hash.get('access_token')
      const refresh = hash.get('refresh_token')
      if (access && refresh) {
        const { error } = await supabase.auth.setSession({
          access_token: access, refresh_token: refresh,
        })
        if (!error) { setReady(true); return }
      }
      const { data } = await supabase.auth.getSession()
      if (data.session) setReady(true)
      else setError('Lien expiré ou déjà utilisé — demande un nouvel e-mail')
    }
    init()
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) setReady(true)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) { setError('Mot de passe : 8 caractères minimum'); return }
    if (password !== confirm) { setError('Les deux mots de passe ne correspondent pas'); return }
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError('Lien expiré ou invalide — demande un nouvel e-mail')
      setLoading(false)
    } else {
      router.push('/admin')
      router.refresh()
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '1.5rem' }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'linear-gradient(135deg, var(--accent), #38bdf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Lock size={22} color="white" />
          </div>
          <h1 style={{ fontWeight: 700, fontSize: '1.5rem', color: 'var(--text)', letterSpacing: '-0.02em' }}>Définir ton mot de passe</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.25rem' }}>Compte admin du portfolio</p>
        </div>
        <div className="card" style={{ padding: '2rem' }}>
          {!ready ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.7 }}>
              {error || 'Lien en cours de vérification…'}
            </p>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input type="password" className="input" placeholder="Nouveau mot de passe (8+ caractères)"
                value={password} onChange={(e) => setPassword(e.target.value)} required />
              <input type="password" className="input" placeholder="Confirme le mot de passe"
                value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
              {error && <p style={{ color: '#dc2626', fontSize: '0.88rem' }}>{error}</p>}
              <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '0.75rem' }}>
                {loading ? 'Enregistrement…' : 'Enregistrer et entrer dans l’admin'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
