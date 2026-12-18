import { NextRequest, NextResponse } from 'next/server'
import { getAdminUser } from '@/lib/admin'
import { createAdminSupabase } from '@/lib/supabase-server'


// Limite de fréquence : chaque appel consomme la clé OpenRouter.
let lastRankAt = 0
const RANK_MIN_INTERVAL_MS = 60_000

export async function POST(req: NextRequest) {
  // Admin exact uniquement (e-mail == ADMIN_EMAIL), pas juste « connecté ».
  const user = await getAdminUser()
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const now = Date.now()
  if (now - lastRankAt < RANK_MIN_INTERVAL_MS) {
    return NextResponse.json(
      { error: 'Classement déjà lancé récemment, réessaie dans une minute' },
      { status: 429 }
    )
  }
  lastRankAt = now

  const admin = createAdminSupabase()

  // Récupérer tout le contenu
  const [{ data: projects }, { data: skills }, { data: certs }] = await Promise.all([
    admin.from('projects').select('id, title, description, tech_stack'),
    admin.from('skills').select('id, name, category, level'),
    admin.from('certificates').select('id, title, issuer, issue_date, description'),
  ])

  const prompt = `Tu es un expert RH et recruteur tech senior. Tu dois évaluer le portfolio d'un développeur junior passionné de Software Engineering, Cybersécurité et IA Engineering.

Pour chaque élément ci-dessous, attribue un score de pertinence de 0 à 100 selon :
- L'impact et la valeur professionnelle
- La pertinence pour un dev junior en 2024-2025
- L'impression et la crédibilité que cela donne
- La rareté / spécialisation (cybersécurité + IA = haute valeur)

Réponds UNIQUEMENT en JSON valide, sans texte autour, dans ce format exact :
{
  "projects": [{"id": "...", "score": 85, "reason": "court résumé"}],
  "skills": [{"id": "...", "score": 90, "reason": "court résumé"}],
  "certificates": [{"id": "...", "score": 75, "reason": "court résumé"}]
}

Voici le contenu à évaluer :

PROJETS:
${JSON.stringify(projects, null, 2)}

COMPÉTENCES:
${JSON.stringify(skills, null, 2)}

CERTIFICATIONS/DIPLÔMES:
${JSON.stringify(certs, null, 2)}`

  // OpenRouter (compatible OpenAI) : clé sur openrouter.ai/keys.
  // Modèle configurable via OPENROUTER_MODEL (défaut : modèle économique fiable).
  if (!process.env.OPENROUTER_API_KEY) {
    return NextResponse.json(
      { error: 'Clé OpenRouter non configurée (OPENROUTER_API_KEY)' },
      { status: 503 }
    )
  }
  const aiRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    }),
  })
  if (!aiRes.ok) {
    return NextResponse.json({ error: 'Service IA indisponible' }, { status: 502 })
  }
  const aiData = await aiRes.json()
  const text: string = aiData.choices?.[0]?.message?.content ?? ''
  let parsed: { projects: any[]; skills: any[]; certificates: any[] }

  try {
    const clean = text.replace(/```json|```/g, '').trim()
    parsed = JSON.parse(clean)
  } catch {
    return NextResponse.json({ error: 'Réponse IA invalide' }, { status: 500 })
  }

  // Mettre à jour les scores en base
  const updates = await Promise.all([
    ...( parsed.projects ?? []).map(({ id, score, reason }: any) =>
      admin.from('projects').update({ relevance_score: score, ai_reasoning: reason, updated_at: new Date().toISOString() }).eq('id', id)
    ),
    ...(parsed.skills ?? []).map(({ id, score, reason }: any) =>
      admin.from('skills').update({ relevance_score: score, ai_reasoning: reason }).eq('id', id)
    ),
    ...(parsed.certificates ?? []).map(({ id, score, reason }: any) =>
      admin.from('certificates').update({ relevance_score: score, ai_reasoning: reason, updated_at: new Date().toISOString() }).eq('id', id)
    ),
  ])

  const errors = updates.filter((u) => u.error).map((u) => u.error?.message)

  return NextResponse.json({
    success: true,
    ranked: {
      projects: parsed.projects?.length ?? 0,
      skills: parsed.skills?.length ?? 0,
      certificates: parsed.certificates?.length ?? 0,
    },
    errors: errors.length ? errors : undefined,
  })
}
