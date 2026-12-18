import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { getAdminUser } from '@/lib/admin'
import { createAdminSupabase } from '@/lib/supabase-server'
import { aiChat, parseAiJson } from '@/lib/ai'

export const maxDuration = 120

const MAX_SIZE_BYTES = 10 * 1024 * 1024

function sniffImage(bytes: Uint8Array): { ext: string; mime: string } | null {
  const startsWith = (sig: number[]) => sig.every((b, i) => bytes[i] === b)
  if (startsWith([0xff, 0xd8, 0xff])) return { ext: 'jpg', mime: 'image/jpeg' }
  if (startsWith([0x89, 0x50, 0x4e, 0x47])) return { ext: 'png', mime: 'image/png' }
  if (startsWith([0x47, 0x49, 0x46, 0x38])) return { ext: 'gif', mime: 'image/gif' }
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && bytes[8] === 0x57 && bytes[9] === 0x45 &&
      bytes[10] === 0x42 && bytes[11] === 0x50) return { ext: 'webp', mime: 'image/webp' }
  return null
}

// Upload d'une image de certificat/diplôme : l'IA (vision, modèle gratuit
// du moment) lit le document et remplit titre, émetteur, date, description.
export async function POST(req: NextRequest) {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'Image manquante' }, { status: 400 })
  if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: 'Image trop volumineuse (10 Mo maximum)' }, { status: 413 })
  }
  const buffer = Buffer.from(await file.arrayBuffer())
  const sniffed = sniffImage(buffer)
  if (!sniffed) {
    return NextResponse.json(
      { error: 'Image uniquement (JPEG, PNG, GIF, WebP) — pour un PDF, fais une capture' },
      { status: 400 })
  }

  const admin = createAdminSupabase()
  const path = `${randomUUID()}.${sniffed.ext}`
  const { error: upErr } = await admin.storage
    .from('certificates')
    .upload(path, buffer, { upsert: false, contentType: sniffed.mime })
  if (upErr) return NextResponse.json({ error: "Échec de l'upload" }, { status: 500 })

  const dataUrl = `data:${sniffed.mime};base64,${buffer.toString('base64')}`
  let extracted: any = {}
  let model = ''
  try {
    const result = await aiChat([{
      role: 'user',
      content: [
        { type: 'text', text: `Lis ce certificat ou diplôme et extrais les informations. Réponds UNIQUEMENT en JSON valide :
{"title":"titre exact du certificat/diplôme","issuer":"organisme émetteur","issue_date":"YYYY-MM-DD ou null","description":"1-2 phrases en français sur ce que ça atteste","score":75}
Le score est la pertinence professionnelle (0-100) pour un développeur junior (Software, Cybersécurité, IA).` },
        { type: 'image_url', image_url: { url: dataUrl } },
      ],
    }], { vision: true, maxTokens: 800 })
    model = result.model
    extracted = parseAiJson<any>(result.text)
  } catch {
    // L'image est stockée ; l'admin pourra compléter à la main.
    extracted = { title: 'Certificat à compléter', issuer: 'À compléter' }
  }

  const { data: cert, error } = await admin.from('certificates').insert({
    title: String(extracted.title || 'Certificat').slice(0, 160),
    issuer: String(extracted.issuer || 'À compléter').slice(0, 120),
    issue_date: /^\d{4}-\d{2}-\d{2}$/.test(extracted.issue_date ?? '') ? extracted.issue_date : null,
    description: extracted.description ? String(extracted.description).slice(0, 600) : null,
    file_path: path,
    file_type: 'image',
    relevance_score: Math.max(0, Math.min(100, Number(extracted.score) || 50)),
  }).select().single()
  if (error) return NextResponse.json({ error: 'Échec enregistrement certificat' }, { status: 500 })

  return NextResponse.json({ success: true, certificate: cert, model })
}
