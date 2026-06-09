import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'

export const dynamic = 'force-dynamic'

// Upload a photo
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { url, caption, is_primary } = body

    if (!url) {
      return NextResponse.json({ error: 'Missing photo URL' }, { status: 400 })
    }

    const db = getDb()
    const photoId = `photo-${uuidv4().substring(0, 8)}`

    // If setting as primary, unset other primary photos
    if (is_primary) {
      db.prepare('UPDATE photos SET is_primary = 0 WHERE is_primary = 1').run()
    }

    const maxOrder = db.prepare('SELECT MAX(sort_order) as max_order FROM photos').get() as any
    const sortOrder = (maxOrder?.max_order || 0) + 1

    db.prepare(`
      INSERT INTO photos (id, url, caption, sort_order, is_primary)
      VALUES (?, ?, ?, ?, ?)
    `).run(photoId, url, caption || null, sortOrder, is_primary ? 1 : 0)

    return NextResponse.json({ photo: { id: photoId } }, { status: 201 })
  } catch (error) {
    console.error('Failed to upload photo:', error)
    return NextResponse.json({ error: 'Failed to upload photo' }, { status: 500 })
  }
}

// Delete a photo
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Missing photo ID' }, { status: 400 })
    }

    const db = getDb()
    db.prepare('DELETE FROM photos WHERE id = ?').run(id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete photo:', error)
    return NextResponse.json({ error: 'Failed to delete photo' }, { status: 500 })
  }
}
