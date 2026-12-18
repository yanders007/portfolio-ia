import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { getAdminUser } from '@/lib/admin'
import { createAdminSupabase } from '@/lib/supabase-server'
import { aiChat, parseAiJson } from '@/lib/ai'

export const maxDuration = 120

const MAX_SIZE_BYTES = 10 * 1024 * 1024

function sniff(bytes: Uint8Array):
  { ext: string; mime: string; fileType: 'image' | 'pdf' } | null {
  const startsWith = (sig: number[]) => sig.every((b, i) => bytes[i] === b)
  if (startsWith([0xff, 0xd8, 0xff])) return { ext: 'jpg', mime: 'image/jpeg', fileType: 'image' }
  if (startsWith([0x89, 0x50, 0x4e, 0x47])) return { ext: 'png', mime: 'image/png', fileType: 'image' }
  if (startsWith([0x47, 0x49, 0x46, 0x38])) return { ext: 'gif', mime: 'image/gif', fileType: 'image' }
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && bytes[8] === 0x57 && bytes[9] === 0x45 &&
      bytes[10] === 0x42 && bytes[11] === 0x50) return { ext: 'webp', mime: 'image/webp', fileType: 'image' }
  if (startsWith([0x25, 0x50, 0x44, 0x46])) return { ext: 'pdf', mime: 'application/pdf', fileType: 'pdf' }
  return null
}

const EXTRACT_PROMPT = `Lis ce certificat ou diplôme et extrais les informations. Réponds UNIQUEMENT en JSON valide :
{"title":"titre exact du certificat/diplôme","issuer":"organisme émetteur","issue_date":"YYYY-MM-DD ou null","description":"1-2 phrases en français sur ce que ça atteste","score":75}
Le score est la pertinence professionnelle (0-100) pour un développeur junior (Software, Cybersécurité, IA).`

// Upload d'un certificat/diplôme (image OU PDF) : l'IA lit le document
// (vision pour les images, extraction de texte pour les PDF) et remplit
// titre, émetteur, date et description automatiquement.
export async function POST(req: NextRequest) {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'Fichier manquant' }, { status: 400 })
  if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: 'Fichier trop volumineux (10 Mo maximum)' }, { status: 413 })
  }
  const buffer = Buffer.from(await file.arrayBuffer())
  const sniffed = sniff(buffer)
  if (!sniffed) {
    return NextResponse.json(
      { error: 'Formats acceptés : images (JPEG, PNG, GIF, WebP) et PDF' },
      { status: 400 })
  }

  const admin = createAdminSupabase()
  const path = `${randomUUID()}.${sniffed.ext}`
  const { error: upErr } = await admin.storage
    .from('certificates')
    .upload(path, buffer, { upsert: false, contentType: sniffed.mime })
  if (upErr) return NextResponse.json({ error: "Échec de l'upload" }, { status: 500 })

  let extracted: any = {}
  let model = ''
  let warning: string | undefined
  try {
    if (sniffed.fileType === 'image') {
      const dataUrl = `data:${sniffed.mime};base64,${buffer.toString('base64')}`
      const result = await aiChat([{
        role: 'user',
        content: [
          { type: 'text', text: EXTRACT_PROMPT },
          { type: 'image_url', image_url: { url: dataUrl } },
        ],
      }], { vision: true, maxTokens: 800 })
      model = result.model
      extracted = parseAiJson<any>(result.text)
    } else {
      // PDF : extraction du texte embarqué, puis analyse par l'IA.
      // Import direct : l'index de pdf-parse tente de lire un fichier de test en serverless.
      const pdfParse = (await import('pdf-parse/lib/pdf-parse.js')).default
      const { text } = await pdfParse(buffer)
      if (text.trim().length < 30) throw new Error('PDF scanné sans texte')
      const result = await aiChat([{
        role: 'user',
        content: `${EXTRACT_PROMPT}\n\nTEXTE DU PDF :\n${text.slice(0, 6000)}`,
      }], { maxTokens: 800 })
      model = result.model
      extracted = parseAiJson<any>(result.text)
    }
  } catch (e) {
    // Le fichier est stocké ; l'admin pourra compléter à la main ou
    // relancer l'analyse (cas typique : PDF scanné sans texte).
    warning = e instanceof Error ? e.message : 'Analyse IA échouée'
    extracted = { title: 'Certificat à compléter', issuer: 'À compléter' }
  }

  const { data: cert, error } = await admin.from('certificates').insert({
    title: String(extracted.title || 'Certificat').slice(0, 160),
    issuer: String(extracted.issuer || 'À compléter').slice(0, 120),
    issue_date: /^\d{4}-\d{2}-\d{2}$/.test(extracted.issue_date ?? '') ? extracted.issue_date : null,
    description: extracted.description ? String(extracted.description).slice(0, 600) : null,
    file_path: path,
    file_type: sniffed.fileType,
    relevance_score: Math.max(0, Math.min(100, Number(extracted.score) || 50)),
  }).select().single()
  if (error) return NextResponse.json({ error: 'Échec enregistrement certificat' }, { status: 500 })

  return NextResponse.json({ success: true, certificate: cert, model, warning })
}
