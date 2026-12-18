import { NextRequest, NextResponse } from 'next/server'
import { createAdminSupabase } from '@/lib/supabase-server'

// Limite de fréquence par IP : les certificats sont publics sur le
// portfolio, mais inutile de laisser générer des URLs signées en masse.
const viewHits = new Map<string, { count: number; resetAt: number }>()
const VIEW_LIMIT = 60
const VIEW_WINDOW_MS = 60_000

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'inconnue'
  const now = Date.now()
  const hit = viewHits.get(ip)
  if (!hit || now > hit.resetAt) {
    viewHits.set(ip, { count: 1, resetAt: now + VIEW_WINDOW_MS })
  } else if (++hit.count > VIEW_LIMIT) {
    return NextResponse.json({ error: 'Trop de requêtes' }, { status: 429 })
  }

  const { id } = await params
  const supabase = createAdminSupabase()

  // Récupérer le certificat
  const { data: cert, error } = await supabase
    .from('certificates')
    .select('file_path, file_type')
    .eq('id', id)
    .single()

  if (error || !cert?.file_path) {
    return NextResponse.json({ error: 'Certificat introuvable' }, { status: 404 })
  }

  // Générer une URL signée (valide 10 minutes)
  const { data: signed, error: signErr } = await supabase
    .storage
    .from('certificates')
    .createSignedUrl(cert.file_path, 600)

  if (signErr || !signed?.signedUrl) {
    return NextResponse.json({ error: 'Impossible de générer le lien' }, { status: 500 })
  }

  return NextResponse.json({ url: signed.signedUrl, type: cert.file_type })
}
