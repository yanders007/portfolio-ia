import { NextRequest, NextResponse } from 'next/server'
import { getAdminUser } from '@/lib/admin'
import { createAdminSupabase } from '@/lib/supabase-server'
import { aiChat, parseAiJson } from '@/lib/ai'

export const maxDuration = 120

const EXTRACT_PROMPT = `Lis ce certificat ou diplôme et extrais les informations. Réponds UNIQUEMENT en JSON valide :
{"title":"titre exact du certificat/diplôme","issuer":"organisme émetteur","issue_date":"YYYY-MM-DD ou null","description":"1-2 phrases en français sur ce que ça atteste","score":75}
Le score est la pertinence professionnelle (0-100) pour un développeur junior (Software, Cybersécurité, IA).`

// Relance l'analyse IA sur un certificat déjà stocké (ex. extraction
// échouée au premier upload).
export async function POST(req: NextRequest) {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const { id } = await req.json().catch(() => ({}))
  if (!id) return NextResponse.json({ error: 'id manquant' }, { status: 400 })

  const admin = createAdminSupabase()
  const { data: cert } = await admin.from('certificates').select('*').eq('id', id).single()
  if (!cert?.file_path) return NextResponse.json({ error: 'Certificat sans fichier' }, { status: 404 })

  const { data: blob, error: dlErr } = await admin.storage
    .from('certificates').download(cert.file_path)
  if (dlErr || !blob) return NextResponse.json({ error: 'Fichier introuvable' }, { status: 404 })
  const buffer = Buffer.from(await blob.arrayBuffer())

  try {
    let extracted: any
    let model = ''
    if (cert.file_type === 'pdf') {
      const pdfParse = (await import('pdf-parse/lib/pdf-parse.js')).default
      const { text } = await pdfParse(buffer)
      if (text.trim().length < 30) {
        return NextResponse.json(
          { error: 'PDF scanné sans texte extractible : envoie une photo/image du document' },
          { status: 422 })
      }
      const result = await aiChat([{
        role: 'user',
        content: `${EXTRACT_PROMPT}\n\nTEXTE DU PDF :\n${text.slice(0, 6000)}`,
      }], { maxTokens: 800 })
      model = result.model
      extracted = parseAiJson<any>(result.text)
    } else {
      const mime = cert.file_path.endsWith('.png') ? 'image/png'
        : cert.file_path.endsWith('.webp') ? 'image/webp'
        : cert.file_path.endsWith('.gif') ? 'image/gif' : 'image/jpeg'
      const result = await aiChat([{
        role: 'user',
        content: [
          { type: 'text', text: EXTRACT_PROMPT },
          { type: 'image_url', image_url: { url: `data:${mime};base64,${buffer.toString('base64')}` } },
        ],
      }], { vision: true, maxTokens: 800 })
      model = result.model
      extracted = parseAiJson<any>(result.text)
    }

    const { data: updated, error } = await admin.from('certificates').update({
      title: String(extracted.title || cert.title).slice(0, 160),
      issuer: String(extracted.issuer || cert.issuer).slice(0, 120),
      issue_date: /^\d{4}-\d{2}-\d{2}$/.test(extracted.issue_date ?? '') ? extracted.issue_date : cert.issue_date,
      description: extracted.description ? String(extracted.description).slice(0, 600) : cert.description,
      relevance_score: Math.max(0, Math.min(100, Number(extracted.score) || cert.relevance_score)),
      updated_at: new Date().toISOString(),
    }).eq('id', id).select().single()
    if (error) return NextResponse.json({ error: 'Échec mise à jour' }, { status: 500 })
    return NextResponse.json({ success: true, certificate: updated, model })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Analyse IA échouée' }, { status: 502 })
  }
}
