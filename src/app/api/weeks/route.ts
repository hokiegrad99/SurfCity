import { NextResponse } from 'next/server'
import { getWeeks } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const year = searchParams.get('year') ? parseInt(searchParams.get('year')!) : undefined
    const weeks = getWeeks(year)
    return NextResponse.json({ weeks })
  } catch (error) {
    console.error('Failed to fetch weeks:', error)
    return NextResponse.json({ error: 'Failed to fetch weeks' }, { status: 500 })
  }
}
