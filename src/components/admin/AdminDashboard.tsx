'use client'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  LayoutDashboard, FolderKanban, Cpu, Award, LogOut, KeyRound, RefreshCw,
  Plus, Trash2, Pencil, Sparkles, Save, X, Upload, ExternalLink, Check
} from 'lucide-react'
import { createClient } from '@/lib/supabase-client'
import type { Profile, Project, Skill, Certificate } from '@/lib/types'

// ─── Types locaux pour les formulaires ──────────────────────────────
type Tab = 'overview' | 'projects' | 'skills' | 'certificates' | 'tokens' | 'profile'

interface Props {
  profile: Profile | null
  projects: Project[]
  skills: Skill[]
  certificates: Certificate[]
  userEmail: string
}

// ─── Composant principal ─────────────────────────────────────────────
export default function AdminDashboard({ profile: initProfile, projects: initProjects, skills: initSkills, certificates: initCerts, userEmail }: Props) {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('overview')
  const [projects, setProjects] = useState(initProjects)
  const [skills, setSkills] = useState(initSkills)
  const [certs, setCerts] = useState(initCerts)
  const [profile, setProfile] = useState(initProfile)
  const [ranking, setRanking] = useState(false)
  const [rankMsg, setRankMsg] = useState('')
  const supabase = createClient()

  const logout = async () => {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  const runAiRank = async () => {
    setRanking(true)
    setRankMsg('L\'IA analyse ton contenu…')
    try {
      const res = await fetch('/api/rank', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        setRankMsg(`✓ Classement mis à jour — ${data.ranked.projects} projets, ${data.ranked.skills} compétences, ${data.ranked.certificates} certifs`)
        router.refresh()
      } else {
        setRankMsg('Erreur lors du classement IA')
      }
    } catch {
      setRankMsg('Erreur réseau')
    } finally {
      setRanking(false)
      setTimeout(() => setRankMsg(''), 5000)
    }
  }

  const NAV = [
    { id: 'overview',      icon: LayoutDashboard, label: 'Vue d\'ensemble' },
    { id: 'projects',      icon: FolderKanban,    label: 'Projets' },
    { id: 'skills',        icon: Cpu,             label: 'Compétences' },
    { id: 'certificates',  icon: Award,           label: 'Certifications' },
    { id: 'tokens',        icon: KeyRound,        label: 'Tokens IA' },
    { id: 'profile',       icon: LayoutDashboard, label: 'Profil' },
  ] as const

  return (
    <div className="admin-shell" style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)', fontFamily: '-apple-system, BlinkMacSystemFont, Inter, sans-serif' }}>

      {/* ── Sidebar ── */}
      <aside className="admin-sidebar" style={{ width: '240px', flexShrink: 0, background: 'var(--bg-card)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', padding: '1.5rem 1rem' }}>
        <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text)', letterSpacing: '-0.02em', marginBottom: '2rem', padding: '0 0.5rem' }}>
          ⚡ Admin Portfolio
        </div>

        <nav className="admin-nav" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flexGrow: 1 }}>
          {NAV.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.65rem 0.75rem', borderRadius: '10px', border: 'none', cursor: 'pointer',
                fontWeight: tab === id ? 600 : 400, fontSize: '0.88rem',
                background: tab === id ? 'rgba(99,102,241,0.1)' : 'transparent',
                color: tab === id ? 'var(--accent)' : 'var(--text-muted)',
                transition: 'all 0.15s', textAlign: 'left', width: '100%',
              }}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        {/* Bouton IA */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button
            onClick={runAiRank}
            disabled={ranking}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              padding: '0.65rem', borderRadius: '10px', border: '1px solid rgba(99,102,241,0.3)',
              background: 'rgba(99,102,241,0.08)', color: 'var(--accent)', cursor: ranking ? 'wait' : 'pointer',
              fontSize: '0.82rem', fontWeight: 600, transition: 'all 0.2s',
              opacity: ranking ? 0.7 : 1,
            }}
          >
            <Sparkles size={14} />
            {ranking ? 'Classement…' : 'Relancer l\'IA'}
          </button>
          {rankMsg && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.4 }}>{rankMsg}</p>}
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center' }}>{userEmail}</p>
          <button onClick={logout} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.5rem', borderRadius: '8px', border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem' }}>
            <LogOut size={14} /> Déconnexion
          </button>
        </div>
      </aside>

      {/* ── Contenu principal ── */}
      <main className="admin-main" style={{ flexGrow: 1, padding: '2rem', overflowY: 'auto', minWidth: 0 }}>
        {tab === 'overview'     && <Overview projects={projects} skills={skills} certs={certs} />}
        {tab === 'projects'     && <ProjectsTab projects={projects} setProjects={setProjects} />}
        {tab === 'skills'       && <SkillsTab skills={skills} setSkills={setSkills} />}
        {tab === 'certificates' && <CertificatesTab certs={certs} setCerts={setCerts} />}
        {tab === 'tokens'       && <TokensTab />}
        {tab === 'profile'      && <ProfileTab profile={profile} setProfile={setProfile} />}
      </main>
    </div>
  )
}

// ─── Overview ────────────────────────────────────────────────────────
function Overview({ projects, skills, certs }: { projects: Project[]; skills: Skill[]; certs: Certificate[] }) {
  return (
    <div>
      <h1 style={{ fontWeight: 700, fontSize: '1.75rem', color: 'var(--text)', letterSpacing: '-0.03em', marginBottom: '0.5rem' }}>Vue d'ensemble</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Gère ton portfolio et relance l'IA pour mettre à jour le classement.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Projets', count: projects.length, top: projects[0]?.title },
          { label: 'Compétences', count: skills.length, top: skills[0]?.name },
          { label: 'Certifications', count: certs.length, top: certs[0]?.title },
        ].map(({ label, count, top }) => (
          <div key={label} className="card" style={{ padding: '1.5rem' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '0.5rem' }}>{label}</p>
            <p style={{ fontWeight: 700, fontSize: '2rem', color: 'var(--text)', letterSpacing: '-0.03em' }}>{count}</p>
            {top && <p style={{ color: 'var(--accent)', fontSize: '0.78rem', marginTop: '0.25rem' }}>⭐ {top}</p>}
          </div>
        ))}
      </div>
      <div className="card" style={{ padding: '1.5rem' }}>
        <p style={{ fontWeight: 600, color: 'var(--text)', marginBottom: '0.5rem' }}>🤖 Comment fonctionne le classement IA ?</p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6 }}>
          Clique sur <strong>Relancer l'IA</strong> dans la sidebar après avoir ajouté ou modifié du contenu. Claude va analyser tous tes projets, compétences et certifications, attribuer un score de pertinence (0–100) à chacun, et le site public affichera automatiquement les plus impressionnants en premier.
        </p>
      </div>
    </div>
  )
}

// ─── Onglet Projets ───────────────────────────────────────────────────
function ProjectsTab({ projects, setProjects }: { projects: Project[]; setProjects: (p: Project[]) => void }) {
  const [syncing, setSyncing] = useState(false)
  const [syncMsg, setSyncMsg] = useState('')
  const syncGithub = async () => {
    setSyncing(true); setSyncMsg('L\'IA lit ton GitHub et tes README…')
    try {
      const res = await fetch('/api/sync-github', { method: 'POST' })
      const data = await res.json()
      setSyncMsg(data.success
        ? `✓ ${data.synced} projets synchronisés depuis GitHub (modèle ${data.model})`
        : `Erreur : ${data.error ?? 'échec'}`)
      if (data.success) setTimeout(() => window.location.reload(), 1200)
    } catch { setSyncMsg('Erreur réseau') } finally { setSyncing(false) }
  }
  const supabase = createClient()
  const router = useRouter()
  const [form, setForm] = useState<Partial<Project> | null>(null)
  const [saving, setSaving] = useState(false)

  const openNew = () => setForm({ title: '', description: '', tech_stack: [], github_url: '', live_url: '' })
  const openEdit = (p: Project) => setForm({ ...p })
  const close = () => setForm(null)

  const save = async () => {
    if (!form?.title) return
    setSaving(true)
    const payload = {
      title: form.title,
      description: form.description ?? null,
      tech_stack: typeof form.tech_stack === 'string'
        ? (form.tech_stack as unknown as string).split(',').map((t) => t.trim()).filter(Boolean)
        : form.tech_stack ?? [],
      github_url: form.github_url ?? null,
      live_url: form.live_url ?? null,
    }

    if (form.id) {
      await supabase.from('projects').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', form.id)
    } else {
      await supabase.from('projects').insert(payload)
    }
    setSaving(false)
    close()
    router.refresh()
  }

  const del = async (id: string) => {
    if (!confirm('Supprimer ce projet ?')) return
    await supabase.from('projects').delete().eq('id', id)
    router.refresh()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontWeight: 700, fontSize: '1.4rem', color: 'var(--text)', letterSpacing: '-0.02em' }}>Projets</h2>
        <button onClick={syncGithub} disabled={syncing} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
          <RefreshCw size={15} /> {syncing ? 'Synchronisation…' : 'Synchroniser depuis GitHub (IA)'}
        </button>
        <button onClick={openNew} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
          <Plus size={15} /> Nouveau projet
        </button>
      </div>

      {/* Liste */}
      {syncMsg && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>{syncMsg}</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {projects.map((p) => (
          <div key={p.id} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flexGrow: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <p style={{ fontWeight: 600, color: 'var(--text)' }}>{p.title}</p>
                <span style={{ fontSize: '0.72rem', color: 'var(--accent)', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '999px', padding: '0.1rem 0.5rem', fontWeight: 600 }}>
                  Score: {Math.round(p.relevance_score)}
                </span>
              </div>
              {p.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '0.5rem' }}>{p.description}</p>}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                {p.tech_stack?.map((t) => <span key={t} className="tech-badge">{t}</span>)}
              </div>
              {p.ai_reasoning && <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.4rem', fontStyle: 'italic' }}>IA: {p.ai_reasoning}</p>}
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', marginLeft: '1rem' }}>
              <button onClick={() => openEdit(p)} className="btn-ghost" style={{ padding: '0.4rem', borderRadius: '8px' }}><Pencil size={14} /></button>
              <button onClick={() => del(p.id)} style={{ padding: '0.4rem', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Formulaire */}
      {form && (
        <FormModal title={form.id ? 'Modifier le projet' : 'Nouveau projet'} onClose={close} onSave={save} saving={saving}>
          <FormField label="Titre *" value={form.title ?? ''} onChange={(v) => setForm({ ...form, title: v })} />
          <FormField label="Description" value={form.description ?? ''} onChange={(v) => setForm({ ...form, description: v })} textarea />
          <FormField label="Technologies (séparées par virgule)" value={Array.isArray(form.tech_stack) ? form.tech_stack.join(', ') : ''} onChange={(v) => setForm({ ...form, tech_stack: v as unknown as string[] })} placeholder="React, TypeScript, Node.js" />
          <FormField label="Lien GitHub" value={form.github_url ?? ''} onChange={(v) => setForm({ ...form, github_url: v })} placeholder="https://github.com/..." />
          <FormField label="Lien démo" value={form.live_url ?? ''} onChange={(v) => setForm({ ...form, live_url: v })} placeholder="https://..." />
        </FormModal>
      )}
    </div>
  )
}

// ─── Onglet Compétences ───────────────────────────────────────────────
function SkillsTab({ skills, setSkills }: { skills: Skill[]; setSkills: (s: Skill[]) => void }) {
  const supabase = createClient()
  const router = useRouter()
  const [form, setForm] = useState<Partial<Skill> | null>(null)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    if (!form?.name) return
    setSaving(true)
    const payload = { name: form.name, category: form.category ?? 'Autre', level: Number(form.level ?? 50) }
    if (form.id) {
      await supabase.from('skills').update(payload).eq('id', form.id)
    } else {
      await supabase.from('skills').insert(payload)
    }
    setSaving(false)
    setForm(null)
    router.refresh()
  }

  const del = async (id: string) => {
    if (!confirm('Supprimer cette compétence ?')) return
    await supabase.from('skills').delete().eq('id', id)
    router.refresh()
  }

  const categories = Array.from(new Set(skills.map((s) => s.category)))

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontWeight: 700, fontSize: '1.4rem', color: 'var(--text)', letterSpacing: '-0.02em' }}>Compétences</h2>
        <button onClick={() => setForm({ name: '', category: 'Langages', level: 60 })} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
          <Plus size={15} /> Nouvelle compétence
        </button>
      </div>

      {categories.map((cat) => (
        <div key={cat} style={{ marginBottom: '1.5rem' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>{cat}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {skills.filter((s) => s.category === cat).map((s) => (
              <div key={s.id} className="card" style={{ padding: '0.9rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ flexGrow: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text)', fontSize: '0.9rem' }}>{s.name}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--accent)', fontWeight: 600 }}>{s.level}%</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'rgba(99,102,241,0.08)', borderRadius: '999px', padding: '0.1rem 0.45rem' }}>IA: {Math.round(s.relevance_score)}</span>
                  </div>
                  <div className="skill-bar-track" style={{ maxWidth: '200px' }}>
                    <div className="skill-bar-fill" style={{ width: `${s.level}%` }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button onClick={() => setForm({ ...s })} className="btn-ghost" style={{ padding: '0.4rem', borderRadius: '8px' }}><Pencil size={14} /></button>
                  <button onClick={() => del(s.id)} style={{ padding: '0.4rem', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {form && (
        <FormModal title={form.id ? 'Modifier la compétence' : 'Nouvelle compétence'} onClose={() => setForm(null)} onSave={save} saving={saving}>
          <FormField label="Nom *" value={form.name ?? ''} onChange={(v) => setForm({ ...form, name: v })} placeholder="ex: Python, React, Docker…" />
          <div>
            <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 500, marginBottom: '0.4rem' }}>Catégorie</label>
            <select
              value={form.category ?? 'Autre'}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input"
            >
              {['Langages', 'Frameworks', 'DevOps', 'Bases de données', 'Cybersécurité', 'IA / ML', 'Outils', 'Autre'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 500, marginBottom: '0.4rem' }}>
              Niveau : {form.level ?? 50}%
            </label>
            <input
              type="range" min={0} max={100}
              value={form.level ?? 50}
              onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              <span>Notions</span><span>Intermédiaire</span><span>Expert</span>
            </div>
          </div>
        </FormModal>
      )}
    </div>
  )
}

// ─── Onglet Certifications ────────────────────────────────────────────
function CertificatesTab({ certs, setCerts }: { certs: Certificate[]; setCerts: (c: Certificate[]) => void }) {
  const supabase = createClient()
  const router = useRouter()
  const [form, setForm] = useState<Partial<Certificate> | null>(null)
  const [saving, setSaving] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const autoRef = useRef<HTMLInputElement>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzeMsg, setAnalyzeMsg] = useState('')
  const analyzeFiles = async (files: File[]) => {
    setAnalyzing(true)
    let done = 0
    const problems: string[] = []
    for (const f of files) {
      setAnalyzeMsg(`L\'IA lit ${done + 1}/${files.length} : ${f.name}…`)
      try {
        const fd = new FormData(); fd.append('file', f)
        const res = await fetch('/api/certificates/analyze', { method: 'POST', body: fd })
        const data = await res.json()
        if (data.success && !data.warning) done++
        else if (data.success) problems.push(`${f.name} : ${data.warning}`)
        else problems.push(`${f.name} : ${data.error ?? 'échec'}`)
      } catch { problems.push(`${f.name} : erreur réseau`) }
      // Rythme doux pour respecter les limites des modèles gratuits.
      if (done + problems.length < files.length) {
        await new Promise((r) => setTimeout(r, 1500))
      }
    }
    setAnalyzing(false)
    setAnalyzeMsg(
      `✓ ${done}/${files.length} certificat(s) rempli(s) par l\'IA` +
      (problems.length ? ` — À vérifier : ${problems.join(' · ')}` : ''))
    setTimeout(() => window.location.reload(), 2500)
  }
  const reanalyzeAll = async () => {
    const incomplete = certs.filter((c) => c.title === 'Certificat à compléter' && c.file_path)
    if (!incomplete.length) { setAnalyzeMsg('Aucun certificat incomplet'); return }
    setAnalyzing(true)
    let done = 0
    for (const c of incomplete) {
      setAnalyzeMsg(`Relance IA ${done + 1}/${incomplete.length}…`)
      try {
        const res = await fetch('/api/certificates/reanalyze', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: c.id }),
        })
        const data = await res.json()
        if (data.success) done++
      } catch {}
      await new Promise((r) => setTimeout(r, 1500))
    }
    setAnalyzing(false)
    setAnalyzeMsg(`✓ ${done}/${incomplete.length} certificat(s) complété(s)`)
    setTimeout(() => window.location.reload(), 2000)
  }
  const reanalyze = async (id: string) => {
    setAnalyzing(true); setAnalyzeMsg('L\'IA relit le document…')
    try {
      const res = await fetch('/api/certificates/reanalyze', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      const data = await res.json()
      if (data.success) {
        setAnalyzeMsg(`✓ Rempli : ${data.certificate.title} (${data.certificate.issuer})`)
        setTimeout(() => window.location.reload(), 1200)
      } else setAnalyzeMsg(`Erreur : ${data.error ?? 'échec'}`)
    } catch { setAnalyzeMsg('Erreur réseau') } finally { setAnalyzing(false) }
  }

  const save = async () => {
    if (!form?.title || !form?.issuer) return
    setSaving(true)

    let filePath = form.file_path
    let fileType = form.file_type

    // Upload du fichier si nouveau fichier sélectionné
    if (file) {
      setUploading(true)
      const fd = new FormData()
      fd.append('file', file)
      if (form.id) fd.append('certId', form.id)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.path) {
        filePath = data.path
        fileType = data.fileType
      }
      setUploading(false)
    }

    const payload = {
      title: form.title,
      issuer: form.issuer,
      issue_date: form.issue_date ?? null,
      description: form.description ?? null,
      file_path: filePath ?? null,
      file_type: fileType ?? null,
    }

    if (form.id) {
      await supabase.from('certificates').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', form.id)
    } else {
      await supabase.from('certificates').insert(payload)
    }
    setSaving(false)
    setForm(null)
    setFile(null)
    router.refresh()
  }

  const del = async (id: string, filePath: string | null) => {
    if (!confirm('Supprimer cette certification ?')) return
    if (filePath) await supabase.storage.from('certificates').remove([filePath])
    await supabase.from('certificates').delete().eq('id', id)
    router.refresh()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontWeight: 700, fontSize: '1.4rem', color: 'var(--text)', letterSpacing: '-0.02em' }}>Certifications & Diplômes</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input ref={autoRef} type="file" accept="image/*,.pdf" multiple style={{ display: 'none' }}
            onChange={(e) => { const fs = Array.from(e.target.files ?? []); if (fs.length) analyzeFiles(fs); e.target.value = '' }} />
          <button onClick={() => autoRef.current?.click()} disabled={analyzing} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
            <Sparkles size={15} /> {analyzing ? 'Lecture IA…' : 'Uploader images/PDF (plusieurs possibles), l\'IA remplit tout'}
          </button>
          <button onClick={reanalyzeAll} disabled={analyzing} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
            <Sparkles size={15} /> Compléter les incomplets (IA)
          </button>
          <button onClick={() => setForm({ title: '', issuer: '', issue_date: '' })} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
            <Plus size={15} /> Manuel
          </button>
        </div>
      </div>

      {analyzeMsg && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>{analyzeMsg}</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {certs.map((c) => (
          <div key={c.id} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                <p style={{ fontWeight: 600, color: 'var(--text)' }}>{c.title}</p>
                <span style={{ fontSize: '0.72rem', color: 'var(--accent)', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '999px', padding: '0.1rem 0.5rem', fontWeight: 600 }}>
                  Score: {Math.round(c.relevance_score)}
                </span>
                {c.file_path && <span style={{ fontSize: '0.72rem', color: '#22c55e', background: 'rgba(34,197,94,0.1)', borderRadius: '999px', padding: '0.1rem 0.5rem' }}>📎 Fichier</span>}
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                {c.issuer}{c.issue_date ? ` · ${new Date(c.issue_date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })}` : ''}
              </p>
              {c.ai_reasoning && <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.3rem', fontStyle: 'italic' }}>IA: {c.ai_reasoning}</p>}
            </div>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {c.file_path && (
                <button onClick={() => reanalyze(c.id)} disabled={analyzing} title="Relancer l'analyse IA" className="btn-ghost" style={{ padding: '0.4rem', borderRadius: '8px' }}><Sparkles size={14} /></button>
              )}
              <button onClick={() => { setForm({ ...c }); setFile(null) }} className="btn-ghost" style={{ padding: '0.4rem', borderRadius: '8px' }}><Pencil size={14} /></button>
              <button onClick={() => del(c.id, c.file_path)} style={{ padding: '0.4rem', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {form && (
        <FormModal title={form.id ? 'Modifier' : 'Nouvelle certification'} onClose={() => { setForm(null); setFile(null) }} onSave={save} saving={saving || uploading}>
          <FormField label="Titre *" value={form.title ?? ''} onChange={(v) => setForm({ ...form, title: v })} placeholder="ex: AWS Certified Developer" />
          <FormField label="Émetteur *" value={form.issuer ?? ''} onChange={(v) => setForm({ ...form, issuer: v })} placeholder="ex: Amazon Web Services, Université…" />
          <FormField label="Date d'obtention" value={form.issue_date ?? ''} onChange={(v) => setForm({ ...form, issue_date: v })} type="date" />
          <FormField label="Description" value={form.description ?? ''} onChange={(v) => setForm({ ...form, description: v })} textarea placeholder="Ce que cette certification atteste…" />

          {/* Upload fichier */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 500, marginBottom: '0.4rem' }}>
              Document (image ou PDF)
            </label>
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                border: `2px dashed ${file ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: '12px', padding: '1.5rem', textAlign: 'center', cursor: 'pointer',
                background: file ? 'rgba(99,102,241,0.04)' : 'var(--bg-secondary)',
                transition: 'all 0.2s',
              }}
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.pdf"
                style={{ display: 'none' }}
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <Upload size={20} style={{ color: 'var(--text-muted)', margin: '0 auto 0.5rem' }} />
              {file ? (
                <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem' }}>✓ {file.name}</p>
              ) : form.file_path ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Fichier existant · Clique pour remplacer</p>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Clique pour uploader un PDF ou une image</p>
              )}
            </div>
          </div>
        </FormModal>
      )}
    </div>
  )
}


// ─── Onglet Tokens IA ─────────────────────────────────────────────────
function TokensTab() {
  const [tokens, setTokens] = useState<any[]>([])
  const [envToken, setEnvToken] = useState(false)
  const [label, setLabel] = useState('')
  const [token, setToken] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    const res = await fetch('/api/tokens')
    const data = await res.json()
    setTokens(data.tokens ?? [])
    setEnvToken(Boolean(data.envToken))
  }
  useEffect(() => { load() }, [])

  const add = async () => {
    if (!token.trim()) return
    setBusy(true); setMsg('Test du token…')
    try {
      const res = await fetch('/api/tokens', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, token }),
      })
      const data = await res.json()
      if (data.success) {
        setMsg(data.test.ok ? `✓ Token ajouté et valide — ${data.test.detail}` : `Token ajouté mais : ${data.test.detail}`)
        setLabel(''); setToken(''); load()
      } else setMsg(`Erreur : ${data.error ?? 'échec'}`)
    } catch { setMsg('Erreur réseau') } finally { setBusy(false) }
  }

  const del = async (id: string) => {
    if (!confirm('Supprimer ce token ?')) return
    await fetch('/api/tokens', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    load()
  }

  const statusBadge = (st: string) => {
    const map: Record<string, [string, string]> = {
      ok: ['✓ Fonctionne', '#16a34a'],
      exhausted: ['Épuisé', '#dc2626'],
      invalid: ['Invalide', '#dc2626'],
      error: ['Erreur', '#d97706'],
      unknown: ['Non testé', '#64748b'],
    }
    const [txt, color] = map[st] ?? map.unknown
    return <span style={{ fontSize: '0.72rem', fontWeight: 600, color, border: `1px solid ${color}55`, borderRadius: '999px', padding: '0.1rem 0.55rem' }}>{txt}</span>
  }

  return (
    <div>
      <h2 style={{ fontWeight: 700, fontSize: '1.4rem', color: 'var(--text)', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>Tokens IA (OpenRouter)</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem', maxWidth: '640px' }}>
        Ajoute un ou plusieurs tokens OpenRouter. Chacun est testé à l'ajout.
        Si un token s'épuise, le système bascule automatiquement sur le suivant,
        et les modèles gratuits disponibles sont retrouvés en direct à chaque appel.
        Crée tes clés sur <strong>openrouter.ai/keys</strong>.
      </p>

      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <input className="input" placeholder="Nom (ex : compte principal, secours 1…)" value={label} onChange={(e) => setLabel(e.target.value)} />
        <input className="input" placeholder="Colle ton token OpenRouter (sk-or-…)" value={token} onChange={(e) => setToken(e.target.value)} type="password" />
        <button onClick={add} disabled={busy || !token.trim()} className="btn-primary" style={{ alignSelf: 'flex-start' }}>
          {busy ? 'Test en cours…' : 'Ajouter et tester'}
        </button>
        {msg && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{msg}</p>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {tokens.map((t) => (
          <div key={t.id} className="card" style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <p style={{ fontWeight: 600, color: 'var(--text)' }}>{t.label}</p>
                {statusBadge(t.status)}
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>{t.token}</p>
              {t.last_error && <p style={{ color: '#dc2626', fontSize: '0.75rem' }}>{t.last_error}</p>}
            </div>
            <button onClick={() => del(t.id)} style={{ padding: '0.4rem', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={14} /></button>
          </div>
        ))}
        {envToken && <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>+ 1 token de secours via la variable Vercel OPENROUTER_API_KEY</p>}
        {tokens.length === 0 && !envToken && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Aucun token pour l'instant — l'IA ne peut pas encore travailler.</p>
        )}
      </div>
    </div>
  )
}

// ─── Onglet Profil ────────────────────────────────────────────────────
function ProfileTab({ profile, setProfile }: { profile: Profile | null; setProfile: (p: Profile) => void }) {
  const supabase = createClient()
  const router = useRouter()
  const [form, setForm] = useState({ name: profile?.name ?? '', email: profile?.email ?? '', github_url: profile?.github_url ?? '', linkedin_url: profile?.linkedin_url ?? '', twitter_url: profile?.twitter_url ?? '' })
  const [saved, setSaved] = useState(false)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const avatarRef = useRef<HTMLInputElement>(null)

  const save = async () => {
    // Upload avatar si nouveau fichier
    let avatarUrl = profile?.avatar_url ?? null
    if (avatarFile) {
      const fd = new FormData()
      fd.append('file', avatarFile)
      fd.append('bucket', 'avatars')
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.url) avatarUrl = data.url
      else if (data.path) avatarUrl = data.path
    }
    await supabase.from('profile').update({ ...form, avatar_url: avatarUrl, updated_at: new Date().toISOString() }).eq('id', profile?.id)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    router.refresh()
  }

  return (
    <div style={{ maxWidth: '560px' }}>
      <h2 style={{ fontWeight: 700, fontSize: '1.4rem', color: 'var(--text)', letterSpacing: '-0.02em', marginBottom: '1.5rem' }}>Mon profil</h2>

      {/* Avatar */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div
          onClick={() => avatarRef.current?.click()}
          style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '1.5rem', fontWeight: 700, color: 'white', flexShrink: 0, border: '3px solid var(--border)' }}
        >
          {avatarFile ? '✓' : form.name.charAt(0)}
        </div>
        <input ref={avatarRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)} />
        <div>
          <button onClick={() => avatarRef.current?.click()} className="btn-ghost" style={{ fontSize: '0.82rem', padding: '0.4rem 0.9rem' }}>
            {avatarFile ? `✓ ${avatarFile.name}` : 'Changer la photo de profil'}
          </button>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>JPG, PNG, WebP — max 5 Mo</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <FormField label="Nom (affiché sur le site)" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Ton prénom et nom" />
        <FormField label="Email de contact" value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="hello@exemple.com" />
        <FormField label="GitHub" value={form.github_url} onChange={(v) => setForm({ ...form, github_url: v })} placeholder="https://github.com/..." />
        <FormField label="LinkedIn" value={form.linkedin_url} onChange={(v) => setForm({ ...form, linkedin_url: v })} placeholder="https://linkedin.com/in/..." />
        <FormField label="Twitter / X" value={form.twitter_url} onChange={(v) => setForm({ ...form, twitter_url: v })} placeholder="https://twitter.com/..." />
        <button onClick={save} className="btn-primary" style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.7rem 1.5rem' }}>
          {saved ? <><Check size={15} /> Sauvegardé !</> : <><Save size={15} /> Sauvegarder</>}
        </button>
      </div>
    </div>
  )
}

// ─── Composants UI réutilisables ──────────────────────────────────────
function FormModal({ title, onClose, onSave, saving, children }: { title: string; onClose: () => void; onSave: () => void; saving: boolean; children: React.ReactNode }) {
  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflow: 'auto', boxShadow: '0 24px 80px rgba(0,0,0,0.4)' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontWeight: 700, color: 'var(--text)', fontSize: '1.05rem' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'var(--bg-secondary)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={16} />
          </button>
        </div>
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {children}
        </div>
        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button onClick={onClose} className="btn-ghost" style={{ fontSize: '0.85rem' }}>Annuler</button>
          <button onClick={onSave} disabled={saving} className="btn-primary" style={{ fontSize: '0.85rem', opacity: saving ? 0.7 : 1, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Save size={14} />{saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </div>
  )
}

function FormField({ label, value, onChange, textarea, placeholder, type }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean; placeholder?: string; type?: string }) {
  return (
    <div>
      <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 500, marginBottom: '0.4rem' }}>{label}</label>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} className="input" placeholder={placeholder} rows={3} style={{ resize: 'vertical', fontFamily: 'inherit' }} />
      ) : (
        <input type={type ?? 'text'} value={value} onChange={(e) => onChange(e.target.value)} className="input" placeholder={placeholder} />
      )}
    </div>
  )
}
