import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'

export const dynamic = 'force-dynamic'

// Update price for a single week or batch of weeks
export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { week_id, week_ids, price } = body

    if (price === undefined || price === null || price < 0) {
      return NextResponse.json({ error: 'Invalid price' }, { status: 400 })
    }

    const db = getDb()

    if (week_id) {
      // Single week price update
      db.prepare('UPDATE weeks SET price = ? WHERE id = ?').run(price, week_id)
      return NextResponse.json({ success: true, updated: 1 })
    }

    if (week_ids && Array.isArray(week_ids)) {
      // Batch price update
      const stmt = db.prepare('UPDATE weeks SET price = ? WHERE id = ?')
      for (const id of week_ids) {
        stmt.run(price, id)
      }
      return NextResponse.json({ success: true, updated: week_ids.length })
    }

    return NextResponse.json({ error: 'Missing week_id or week_ids' }, { status: 400 })
  } catch (error) {
    console.error('Failed to update price:', error)
    return NextResponse.json({ error: 'Failed to update price' }, { status: 500 })
  }
}

// Block/unblock weeks for family use
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { week_id, block, reason } = body

    if (!week_id) {
      return NextResponse.json({ error: 'Missing week ID' }, { status: 400 })
    }

    const db = getDb()
    const week = db.prepare('SELECT * FROM weeks WHERE id = ?').get(week_id) as any

    if (!week) {
      return NextResponse.json({ error: 'Week not found' }, { status: 404 })
    }

    if (block) {
      db.prepare('UPDATE weeks SET status = ?, blocked_reason = ? WHERE id = ?')
        .run('blocked', reason || 'Blocked by admin', week_id)
    } else {
      if (week.status === 'blocked') {
        db.prepare('UPDATE weeks SET status = ?, blocked_reason = NULL WHERE id = ?')
          .run('available', week_id)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to update week:', error)
    return NextResponse.json({ error: 'Failed to update week' }, { status: 500 })
  }
}

// Batch block weeks
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { week_ids, block, reason } = body

    if (!week_ids || !Array.isArray(week_ids)) {
      return NextResponse.json({ error: 'Missing week IDs' }, { status: 400 })
    }

    const db = getDb()
    const status = block ? 'blocked' : 'available'
    const stmt = db.prepare('UPDATE weeks SET status = ?, blocked_reason = ? WHERE id = ? AND status = ?')

    for (const weekId of week_ids) {
      if (block) {
        stmt.run(status, reason || 'Blocked by admin', weekId, 'available')
      } else {
        stmt.run(status, null, weekId, 'blocked')
      }
    }

    return NextResponse.json({ success: true, updated: week_ids.length })
  } catch (error) {
    console.error('Failed to batch update weeks:', error)
    return NextResponse.json({ error: 'Failed to update weeks' }, { status: 500 })
  }
}
