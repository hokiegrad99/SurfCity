import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET() {
  try {
    const db = getDb()
    const row = db.prepare('SELECT * FROM contact_content WHERE id = 1').get() as any
    if (row) {
      row.contact_items = JSON.parse(row.contact_items || '[]')
    }
    return NextResponse.json({ content: row })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch contact content' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const db = getDb()

    const fields = ['header_title', 'header_subtitle', 'contact_items', 'response_time_title', 'response_time_text', 'booking_title', 'booking_text', 'form_heading', 'form_success_message']
    const updates: string[] = []
    const values: any[] = []

    for (const field of fields) {
      if (body[field] !== undefined) {
        let value = body[field]
        if (field === 'contact_items') {
          value = JSON.stringify(value)
        }
        updates.push(`${field} = ?`)
        values.push(value)
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 })
    }

    updates.push('updated_at = CURRENT_TIMESTAMP')
    values.push(1)

    db.prepare(`UPDATE contact_content SET ${updates.join(', ')} WHERE id = ?`).run(...values)

    const row = db.prepare('SELECT * FROM contact_content WHERE id = 1').get() as any
    if (row) {
      row.contact_items = JSON.parse(row.contact_items || '[]')
    }

    return NextResponse.json({ success: true, content: row })
  } catch (error) {
    console.error('Failed to update contact content:', error)
    return NextResponse.json({ error: 'Failed to update contact content' }, { status: 500 })
  }
}
