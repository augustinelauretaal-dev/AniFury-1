import { NextRequest, NextResponse } from 'next/server'
import { searchAnime } from '@/lib/api'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || ''
  if (!q.trim()) return NextResponse.json([])
  try {
    const data = await searchAnime(q, 1)
    return NextResponse.json(data.animes.slice(0, 6))
  } catch {
    return NextResponse.json([])
  }
}
