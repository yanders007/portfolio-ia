import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { createAdminSupabase } from '@/lib/supabase-server'

export async function POST(req: NextRequest) {
  // Vérifier que l'utilisateur est authentifié
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  const certId = formData.get('certId') as string | null

  if (!file) return NextResponse.json({ error: 'Fichier manquant' }, { status: 400 })

  // Déterminer le type
  const isImage = file.type.startsWith('image/')
  const isPdf = file.type === 'application/pdf'
  if (!isImage && !isPdf) {
    return NextResponse.json({ error: 'Seuls les images et PDFs sont acceptés' }, { status: 400 })
  }
  const fileType = isImage ? 'image' : 'pdf'
  const ext = isImage ? file.name.split('.').pop() ?? 'jpg' : 'pdf'
  const path = `${certId ?? Date.now()}.${ext}`

  // Upload via admin client (contourne RLS storage)
  const admin = createAdminSupabase()
  const { error: upErr } = await admin.storage
    .from('certificates')
    .upload(path, file, { upsert: true, contentType: file.type })

  if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 })

  return NextResponse.json({ path, fileType })
}
