import { createAdminSupabase } from '@/lib/supabase-server'

// ── Moteur IA auto-adaptatif ─────────────────────────────────────────
// - Tokens OpenRouter multiples (table ai_tokens, service role only) :
//   essayés dans l'ordre, un token épuisé/invalide est marqué et on
//   bascule automatiquement sur le suivant.
// - Modèles : la liste des modèles GRATUITS est récupérée en direct sur
//   OpenRouter à chaque appel. Si un modèle disparaît du gratuit, le
//   suivant prend le relais sans intervention.

export interface AiToken {
  id: string | null // null = token d'environnement (OPENROUTER_API_KEY)
  label: string
  token: string
  status: string
}

export async function getTokens(): Promise<AiToken[]> {
  const admin = createAdminSupabase()
  const { data } = await admin
    .from('ai_tokens')
    .select('id, label, token, status')
    .order('created_at', { ascending: true })
  const tokens: AiToken[] = (data ?? []).map((t: any) => ({
    id: t.id, label: t.label, token: t.token, status: t.status,
  }))
  if (process.env.OPENROUTER_API_KEY) {
    tokens.push({
      id: null, label: 'Variable Vercel',
      token: process.env.OPENROUTER_API_KEY, status: 'unknown',
    })
  }
  // Les tokens connus bons d'abord, les épuisés en dernier recours.
  const rank = (s: string) => (s === 'ok' ? 0 : s === 'unknown' ? 1 : 2)
  return tokens.sort((a, b) => rank(a.status) - rank(b.status))
}

async function markToken(id: string | null, status: string, error?: string) {
  if (!id) return
  const admin = createAdminSupabase()
  await admin.from('ai_tokens').update({
    status,
    last_error: error ?? null,
    last_used_at: new Date().toISOString(),
  }).eq('id', id)
}

interface OrModel {
  id: string
  pricing?: { prompt?: string; completion?: string }
  architecture?: { input_modalities?: string[]; output_modalities?: string[] }
  context_length?: number
}

// Liste live des modèles gratuits (texte en sortie), vision si demandé.
export async function listFreeModels(vision = false): Promise<string[]> {
  try {
    const res = await fetch('https://openrouter.ai/api/v1/models', {
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const { data } = (await res.json()) as { data: OrModel[] }
    return data
      .filter((m) =>
        Number(m.pricing?.prompt ?? 1) === 0 &&
        Number(m.pricing?.completion ?? 1) === 0 &&
        (m.architecture?.output_modalities ?? ['text']).includes('text') &&
        (!vision || (m.architecture?.input_modalities ?? []).includes('image'))
      )
      // Plus gros contexte d'abord = généralement meilleurs modèles.
      .sort((a, b) => (b.context_length ?? 0) - (a.context_length ?? 0))
      .map((m) => m.id)
      .slice(0, 8)
  } catch {
    return []
  }
}

export interface AiResult {
  text: string
  model: string
  tokenLabel: string
}

// Appel IA avec bascule automatique token × modèle.
export async function aiChat(
  messages: unknown[],
  opts: { vision?: boolean; maxTokens?: number } = {}
): Promise<AiResult> {
  const tokens = await getTokens()
  if (tokens.length === 0) {
    throw new Error('Aucun token OpenRouter configuré (onglet Tokens IA)')
  }
  let models = await listFreeModels(opts.vision)
  // Un modèle forcé n'est prioritaire que s'il est gratuit (sinon il
  // brûlerait le crédit et ferait marquer le token épuisé à tort).
  const forced = process.env.OPENROUTER_MODEL
  if (forced && (forced.endsWith(':free') || forced === 'openrouter/free')) {
    models = [forced, ...models.filter((m) => m !== forced)]
  }
  if (models.length === 0) models = ['openrouter/free']

  let lastError = 'Service IA indisponible'
  for (const tok of tokens) {
    let tokenDead = false
    // Un seul appel par token : OpenRouter bascule lui-même entre les
    // modèles gratuits (fallback natif `models`), endpoints triés par
    // débit. La liste ne contient que du gratuit vérifié en direct,
    // donc aucune bascule payante possible.
    {
      try {
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${tok.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: models[0],
            models,
            provider: { sort: 'throughput' },
            max_tokens: opts.maxTokens ?? 2000,
            messages,
          }),
        })
        if (res.ok) {
          const data = await res.json()
          const text: string = data.choices?.[0]?.message?.content ?? ''
          if (text) {
            await markToken(tok.id, 'ok')
            return { text, model: data.model ?? models[0], tokenLabel: tok.label }
          }
          lastError = 'Réponse vide (tous modèles gratuits)'
        } else {
        const body = await res.text().catch(() => '')
        lastError = `HTTP ${res.status} (tous modèles gratuits)`
        // 401/402/403 = token invalide ou sans crédit : inutile d'essayer
        // d'autres modèles avec, on passe au token suivant.
        if ([401, 402, 403].includes(res.status)) {
          await markToken(tok.id, res.status === 402 ? 'exhausted' : 'invalid',
            body.slice(0, 200))
          tokenDead = true
        }
        // 429 = rate limit du compte : petite pause avant le token suivant.
        if (res.status === 429) {
          await new Promise((r) => setTimeout(r, 3000))
        }
        }
      } catch {
        lastError = 'Erreur réseau OpenRouter'
      }
    }
    if (!tokenDead && tok.status !== 'ok') {
      // Tous les modèles ont échoué avec ce token sans verdict clair.
      await markToken(tok.id, 'error', lastError)
    }
  }
  throw new Error(lastError)
}

// Test rapide d'un token : renvoie son statut.
export async function testToken(token: string): Promise<{ ok: boolean; status: string; detail: string }> {
  try {
    const res = await fetch('https://openrouter.ai/api/v1/auth/key', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      const data = await res.json()
      const limit = data.data?.limit
      const usage = data.data?.usage ?? 0
      if (limit != null && usage >= limit) {
        return { ok: false, status: 'exhausted', detail: 'Crédit épuisé' }
      }
      return { ok: true, status: 'ok', detail: limit == null ? 'Valide (sans plafond)' : `Valide (${usage}/${limit} utilisés)` }
    }
    return { ok: false, status: 'invalid', detail: `Refusé par OpenRouter (HTTP ${res.status})` }
  } catch {
    return { ok: false, status: 'error', detail: 'Erreur réseau' }
  }
}

export function parseAiJson<T>(text: string): T {
  const clean = text.replace(/```json|```/g, '').trim()
  const start = clean.indexOf('{')
  const end = clean.lastIndexOf('}')
  return JSON.parse(clean.slice(start, end + 1)) as T
}
