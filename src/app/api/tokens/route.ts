import { NextRequest, NextResponse } from 'next/server'
import { getAdminUser } from '@/lib/admin'
import { createAdminSupabase } from '@/lib/supabase-server'
import { testToken } from '@/lib/ai'

const mask = (t: string) => `${t.slice(0, 10)}…${t.slice(-4)}`

export async function GET() {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const admin = createAdminSupabase()
  const { data } = await admin
    .from('ai_tokens')
    .select('id, label, token, status, last_error, last_used_at, created_at')
    .order('created_at', { ascending: true })
  return NextResponse.json({
    tokens: (data ?? []).map((t: any) => ({ ...t, token: mask(t.token) })),
    envToken: Boolean(process.env.OPENROUTER_API_KEY),
  })
}

export async function POST(req: NextRequest) {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const { label, token } = await req.json().catch(() => ({}))
  if (!token || typeof token !== 'string' || token.trim().length < 20) {
    return NextResponse.json({ error: 'Token invalide' }, { status: 400 })
  }
  // Test immédiat : on ne stocke que des tokens qui répondent.
  const test = await testToken(token.trim())
  const admin = createAdminSupabase()
  const { data, error } = await admin.from('ai_tokens').insert({
    label: (label || 'Token OpenRouter').toString().slice(0, 60),
    token: token.trim(),
    status: test.status,
    last_error: test.ok ? null : test.detail,
    last_used_at: new Date().toISOString(),
  }).select('id, label, status').single()
  if (error) return NextResponse.json({ error: 'Échec enregistrement' }, { status: 500 })
  return NextResponse.json({ success: true, token: data, test })
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const { id } = await req.json().catch(() => ({}))
  if (!id) return NextResponse.json({ error: 'id manquant' }, { status: 400 })
  const admin = createAdminSupabase()
  await admin.from('ai_tokens').delete().eq('id', id)
  return NextResponse.json({ success: true })
}
