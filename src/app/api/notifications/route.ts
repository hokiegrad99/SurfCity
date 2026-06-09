import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const unreadOnly = searchParams.get('unreadOnly') === 'true'
    const db = getDb()

    let query = 'SELECT * FROM notifications'
    if (unreadOnly) query += ' WHERE is_read = 0'
    query += ' ORDER BY created_at DESC LIMIT 50'

    const notifications = db.prepare(query).all()
    return NextResponse.json({ notifications })
  } catch (error) {
    console.error('Failed to fetch notifications:', error)
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, markAllRead } = body
    const db = getDb()

    if (markAllRead) {
      db.prepare('UPDATE notifications SET is_read = 1 WHERE is_read = 0').run()
    } else if (id) {
      db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(id)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to update notifications:', error)
    return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 })
  }
}
