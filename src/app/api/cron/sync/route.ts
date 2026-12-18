import { NextRequest, NextResponse } from 'next/server'
import { syncGithubProjects, rankContent } from '@/lib/sync'

export const maxDuration = 180

// Rafraîchissement automatique quotidien (Vercel Cron) : projets GitHub
// + classement, sans intervention. Protégé par CRON_SECRET.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const sync = await syncGithubProjects()
    const rank = await rankContent()
    return NextResponse.json({ success: true, sync, rank })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Échec cron' }, { status: 502 })
  }
}
