import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = getDb()
    const photos = db.prepare('SELECT * FROM photos ORDER BY sort_order ASC, created_at DESC').all()
    return NextResponse.json({ photos })
  } catch (error) {
    return NextResponse.json({ photos: [] })
  }
}
