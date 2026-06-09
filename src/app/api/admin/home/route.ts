import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET() {
  try {
    const db = getDb()
    const row = db.prepare('SELECT * FROM home_content WHERE id = 1').get() as any
    if (row) {
      row.hero = JSON.parse(row.hero || '{}')
      row.stats = JSON.parse(row.stats || '[]')
      row.features = JSON.parse(row.features || '[]')
      row.about_bullets = JSON.parse(row.about_bullets || '[]')
      row.testimonial = JSON.parse(row.testimonial || '{}')
      row.footer = JSON.parse(row.footer || '{}')
    }
    return NextResponse.json({ content: row })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch home content' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const db = getDb()

    const fields = ['hero', 'stats', 'features', 'about_heading', 'about_description', 'about_bullets', 'testimonial', 'footer']
    const updates: string[] = []
    const values: (string | number)[] = []

    for (const field of fields) {
      if (body[field] !== undefined) {
        let value = body[field]
        if (['hero', 'stats', 'features', 'about_bullets', 'testimonial', 'footer'].includes(field)) {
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

    db.prepare(`UPDATE home_content SET ${updates.join(', ')} WHERE id = ?`).run(...values)

    const row = db.prepare('SELECT * FROM home_content WHERE id = 1').get() as any
    if (row) {
      row.hero = JSON.parse(row.hero || '{}')
      row.stats = JSON.parse(row.stats || '[]')
      row.features = JSON.parse(row.features || '[]')
      row.about_bullets = JSON.parse(row.about_bullets || '[]')
      row.testimonial = JSON.parse(row.testimonial || '{}')
      row.footer = JSON.parse(row.footer || '{}')
    }

    return NextResponse.json({ success: true, content: row })
  } catch (error) {
    console.error('Failed to update home content:', error)
    return NextResponse.json({ error: 'Failed to update home content' }, { status: 500 })
  }
}
