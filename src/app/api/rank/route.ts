import { NextResponse } from 'next/server'
import { getAdminUser } from '@/lib/admin'
import { rankContent } from '@/lib/sync'

export const maxDuration = 120

let lastRankAt = 0

export async function POST() {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  if (Date.now() - lastRankAt < 60_000) {
    return NextResponse.json({ error: 'Classement déjà lancé récemment, réessaie dans une minute' }, { status: 429 })
  }
  lastRankAt = Date.now()
  try {
    const result = await rankContent()
    return NextResponse.json({ success: true, ...result })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Échec classement IA' }, { status: 502 })
  }
}
