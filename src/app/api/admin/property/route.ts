import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const db = getDb()

    const allowedFields = ['name', 'description', 'address', 'bedrooms', 'bathrooms', 'max_guests', 'amenities', 'rules']
    const updates: string[] = []
    const values: any[] = []

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        let value = body[field]
        if (field === 'amenities' || field === 'rules') {
          value = JSON.stringify(value)
        }
        if (field === 'bedrooms' || field === 'bathrooms' || field === 'max_guests') {
          value = parseInt(value)
          if (isNaN(value) || value < 0) {
            return NextResponse.json({ error: `Invalid value for ${field}` }, { status: 400 })
          }
        }
        updates.push(`${field} = ?`)
        values.push(value)
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 })
    }

    updates.push('updated_at = CURRENT_TIMESTAMP')
    values.push(1) // property id is always 1

    db.prepare(`UPDATE property SET ${updates.join(', ')} WHERE id = ?`).run(...values)

    const property = db.prepare('SELECT * FROM property WHERE id = 1').get() as any
    if (property) {
      property.amenities = JSON.parse(property.amenities || '[]')
      property.rules = JSON.parse(property.rules || '[]')
    }

    return NextResponse.json({ success: true, property })
  } catch (error) {
    console.error('Failed to update property:', error)
    return NextResponse.json({ error: 'Failed to update property' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const db = getDb()
    const property = db.prepare('SELECT * FROM property WHERE id = 1').get() as any
    if (property) {
      property.amenities = JSON.parse(property.amenities || '[]')
      property.rules = JSON.parse(property.rules || '[]')
    }
    return NextResponse.json({ property })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch property' }, { status: 500 })
  }
}
