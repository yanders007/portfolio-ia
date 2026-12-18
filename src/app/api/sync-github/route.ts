import { NextResponse } from 'next/server'
import { getAdminUser } from '@/lib/admin'
import { syncGithubProjects } from '@/lib/sync'

export const maxDuration = 120

let lastSyncAt = 0

export async function POST() {
  if (!(await getAdminUser())) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  if (Date.now() - lastSyncAt < 60_000) {
    return NextResponse.json({ error: 'Synchronisation déjà lancée récemment, réessaie dans une minute' }, { status: 429 })
  }
  lastSyncAt = Date.now()
  try {
    const result = await syncGithubProjects()
    return NextResponse.json({ success: true, ...result })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Échec synchronisation' }, { status: 502 })
  }
}
