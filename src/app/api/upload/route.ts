import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { getAdminUser } from '@/lib/admin'
import { createAdminSupabase } from '@/lib/supabase-server'

const MAX_SIZE_BYTES = 10 * 1024 * 1024 // 10 Mo

// Type réel d'après les premiers octets du fichier, jamais d'après le
// type déclaré par le navigateur. SVG refusé : il peut contenir du script.
function sniffType(bytes: Uint8Array): { ext: string; mime: string; fileType: 'image' | 'pdf' } | null {
  const startsWith = (sig: number[]) => sig.every((b, i) => bytes[i] === b)
  if (startsWith([0xff, 0xd8, 0xff])) return { ext: 'jpg', mime: 'image/jpeg', fileType: 'image' }
  if (startsWith([0x89, 0x50, 0x4e, 0x47])) return { ext: 'png', mime: 'image/png', fileType: 'image' }
  if (startsWith([0x47, 0x49, 0x46, 0x38])) return { ext: 'gif', mime: 'image/gif', fileType: 'image' }
  // WebP : "RIFF" .... "WEBP"
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return { ext: 'webp', mime: 'image/webp', fileType: 'image' }
  }
  if (startsWith([0x25, 0x50, 0x44, 0x46])) return { ext: 'pdf', mime: 'application/pdf', fileType: 'pdf' }
  return null
}

export async function POST(req: NextRequest) {
  const user = await getAdminUser()
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'Fichier manquant' }, { status: 400 })
  if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: 'Fichier trop volumineux (10 Mo maximum)' }, { status: 413 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const sniffed = sniffType(buffer)
  if (!sniffed) {
    return NextResponse.json(
      { error: 'Seules les images (JPEG, PNG, GIF, WebP) et les PDFs sont acceptés' },
      { status: 400 }
    )
  }

  // Nom généré par le serveur : aucun élément fourni par le client
  // (nom, extension, certId) n'entre dans le chemin de stockage,
  // et upsert est désactivé pour ne jamais écraser un fichier existant.
  const path = `${randomUUID()}.${sniffed.ext}`
  // Photo de profil : bucket public dédié, URL directe affichable.
  // Tout le reste (certificats) : bucket privé, URL signée temporaire.
  const bucket = formData.get('bucket') === 'avatars' && sniffed.fileType === 'image'
    ? 'avatars' : 'certificates'

  const admin = createAdminSupabase()
  const { error: upErr } = await admin.storage
    .from(bucket)
    .upload(path, buffer, { upsert: false, contentType: sniffed.mime })

  if (upErr) return NextResponse.json({ error: "Échec de l'upload" }, { status: 500 })

  const url = bucket === 'avatars'
    ? admin.storage.from('avatars').getPublicUrl(path).data.publicUrl
    : undefined
  return NextResponse.json({ path, fileType: sniffed.fileType, url })
}
