import { NextRequest, NextResponse } from 'next/server'
import { getSchedule } from '@/lib/api'

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get('date') || new Date().toISOString().split('T')[0]
  try {
    const data = await getSchedule(date)
    return NextResponse.json(data)
  } catch {
    return NextResponse.json([], { status: 200 })
  }
}
