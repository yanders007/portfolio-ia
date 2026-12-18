import { createAdminSupabase } from '@/lib/supabase-server'
import { aiChat, parseAiJson } from '@/lib/ai'

// ── Synchronisation GitHub → projets du portfolio ────────────────────
// Lit les repos publics, leurs README, et laisse l'IA choisir les plus
// impressionnants/impactants, écrire les descriptions (FR) et scorer.

interface GhRepo {
  name: string
  full_name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  forks_count: number
  size: number
  fork: boolean
  archived: boolean
  pushed_at: string
  topics?: string[]
}

async function fetchReadme(fullName: string): Promise<string> {
  try {
    const res = await fetch(`https://api.github.com/repos/${fullName}/readme`, {
      headers: { Accept: 'application/vnd.github.raw+json', 'User-Agent': 'portfolio-ia' },
    })
    if (!res.ok) return ''
    const text = await res.text()
    return text.slice(0, 2500)
  } catch {
    return ''
  }
}

export async function syncGithubProjects() {
  const admin = createAdminSupabase()
  const { data: profile } = await admin.from('profile').select('github_url').single()
  const username = profile?.github_url?.match(/github\.com\/([^/]+)/)?.[1]
  if (!username) throw new Error('URL GitHub absente du profil')

  const res = await fetch(
    `https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`,
    { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-ia' } }
  )
  if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`)
  const repos = ((await res.json()) as GhRepo[])
    .filter((r) => !r.fork && !r.archived && r.size > 0)
    .sort((a, b) =>
      (b.stargazers_count * 10 + Math.min(b.size / 500, 20)) -
      (a.stargazers_count * 10 + Math.min(a.size / 500, 20)))
    .slice(0, 18)

  const candidates = await Promise.all(repos.map(async (r) => ({
    name: r.name,
    url: r.html_url,
    description: r.description ?? '',
    language: r.language ?? '',
    stars: r.stargazers_count,
    topics: r.topics ?? [],
    readme: await fetchReadme(r.full_name),
  })))

  const prompt = `Tu es un expert RH tech. Voici les dépôts GitHub publics d'un développeur junior (Bénin, Software Engineering, Cybersécurité, IA). Choisis les 6 projets les plus impressionnants, importants et impactants pour un portfolio (impact réel, complexité, originalité, valeur pro). Ignore les exercices triviaux et les repos vides.

Pour chaque projet choisi, écris en français : un titre propre, une description de 2 phrases maximum (concrète, sans exagération), la stack technique (3-5 éléments), un score de pertinence 0-100 et une raison courte.

Réponds UNIQUEMENT en JSON valide :
{"projects":[{"url":"...","title":"...","description":"...","tech_stack":["..."],"score":85,"reason":"..."}]}

DÉPÔTS :
${JSON.stringify(candidates, null, 2)}`

  const { text, model, tokenLabel } = await aiChat(
    [{ role: 'user', content: prompt }], { maxTokens: 3000 })
  const parsed = parseAiJson<{ projects: any[] }>(text)
  const chosen = (parsed.projects ?? []).filter((p) => p.url && p.title).slice(0, 6)
  if (chosen.length === 0) throw new Error('Aucun projet retenu par l’IA')

  // Remplace les projets issus de GitHub, garde les projets manuels
  // (sans URL GitHub, ex. jeu mobile non publié).
  const { data: existing } = await admin.from('projects').select('id, github_url')
  const manual = (existing ?? []).filter((p: any) => !p.github_url)
  const githubIds = (existing ?? []).filter((p: any) => p.github_url).map((p: any) => p.id)
  if (githubIds.length) await admin.from('projects').delete().in('id', githubIds)

  const { error } = await admin.from('projects').insert(chosen.map((p) => ({
    title: String(p.title).slice(0, 120),
    description: String(p.description ?? '').slice(0, 600),
    tech_stack: Array.isArray(p.tech_stack) ? p.tech_stack.slice(0, 6).map(String) : [],
    github_url: p.url,
    relevance_score: Math.max(0, Math.min(100, Number(p.score) || 50)),
    ai_reasoning: String(p.reason ?? '').slice(0, 300),
    updated_at: new Date().toISOString(),
  })))
  if (error) throw new Error('Échec écriture projets')

  return { synced: chosen.length, manualKept: manual.length, model, tokenLabel,
           titles: chosen.map((p) => p.title) }
}

// ── Classement IA du contenu existant ────────────────────────────────
export async function rankContent() {
  const admin = createAdminSupabase()
  const [{ data: projects }, { data: skills }, { data: certs }] = await Promise.all([
    admin.from('projects').select('id, title, description, tech_stack'),
    admin.from('skills').select('id, name, category, level'),
    admin.from('certificates').select('id, title, issuer, issue_date, description'),
  ])

  const prompt = `Tu es un expert RH et recruteur tech senior. Évalue le portfolio d'un développeur junior (Software Engineering, Cybersécurité, IA). Pour chaque élément, score de pertinence 0-100 : impact, valeur professionnelle, impression, rareté (cybersécurité + IA = haute valeur).

Estime aussi son GPA global approximatif sur 4.0, en fonction de l'ensemble : niveau et nombre de compétences, certifications obtenues, qualité des projets. Sois réaliste et exigeant (4.0 = exceptionnel, 3.0 = solide, 2.0 = moyen).

Réponds UNIQUEMENT en JSON valide :
{"gpa":3.2,"gpa_reason":"court résumé","projects":[{"id":"...","score":85,"reason":"court résumé"}],"skills":[{"id":"...","score":90,"reason":"..."}],"certificates":[{"id":"...","score":75,"reason":"..."}]}

PROJETS:
${JSON.stringify(projects, null, 2)}

COMPÉTENCES:
${JSON.stringify(skills, null, 2)}

CERTIFICATIONS:
${JSON.stringify(certs, null, 2)}`

  const { text, model, tokenLabel } = await aiChat(
    [{ role: 'user', content: prompt }], { maxTokens: 2000 })
  const parsed = parseAiJson<any>(text)
  const now = new Date().toISOString()
  const updates = await Promise.all([
    ...(parsed.projects ?? []).map(({ id, score, reason }: any) =>
      admin.from('projects').update({ relevance_score: score, ai_reasoning: reason, updated_at: now }).eq('id', id)),
    ...(parsed.skills ?? []).map(({ id, score, reason }: any) =>
      admin.from('skills').update({ relevance_score: score, ai_reasoning: reason }).eq('id', id)),
    ...(parsed.certificates ?? []).map(({ id, score, reason }: any) =>
      admin.from('certificates').update({ relevance_score: score, ai_reasoning: reason, updated_at: now }).eq('id', id)),
  ])
  const errors = updates.filter((u) => u.error).map((u) => u.error?.message)
  const gpa = Math.max(0, Math.min(4, Number(parsed.gpa) || 0))
  if (gpa > 0) {
    const { data: prof } = await admin.from('profile').select('id').single()
    if (prof) {
      await admin.from('profile').update({
        gpa, gpa_reasoning: String(parsed.gpa_reason ?? '').slice(0, 300),
      }).eq('id', prof.id)
    }
  }
  return {
    gpa: gpa || undefined,
    ranked: {
      projects: parsed.projects?.length ?? 0,
      skills: parsed.skills?.length ?? 0,
      certificates: parsed.certificates?.length ?? 0,
    },
    model, tokenLabel,
    errors: errors.length ? errors : undefined,
  }
}
