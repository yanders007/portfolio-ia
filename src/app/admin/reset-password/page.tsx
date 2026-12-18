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
    // Le lien e-mail contient la session de récupération dans l'URL :
    // le client navigateur la détecte et ouvre une session temporaire.
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true)
    })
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
              Lien en cours de vérification… Si rien ne se passe, le lien a expiré :
              demande un nouvel e-mail de réinitialisation.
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
