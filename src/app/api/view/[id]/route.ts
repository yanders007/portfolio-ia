import { NextRequest, NextResponse } from 'next/server'
import { createAdminSupabase } from '@/lib/supabase-server'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

  // Générer une URL signée (valide 1h)
  const { data: signed, error: signErr } = await supabase
    .storage
    .from('certificates')
    .createSignedUrl(cert.file_path, 3600)

  if (signErr || !signed?.signedUrl) {
    return NextResponse.json({ error: 'Impossible de générer le lien' }, { status: 500 })
  }

  return NextResponse.json({ url: signed.signedUrl, type: cert.file_type })
}
