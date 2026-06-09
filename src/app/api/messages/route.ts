import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const unreadOnly = searchParams.get('unreadOnly') === 'true'
    const db = getDb()

    let query = 'SELECT * FROM messages'
    if (unreadOnly) query += ' WHERE is_read = 0'
    query += ' ORDER BY created_at DESC'

    const messages = db.prepare(query).all()
    return NextResponse.json({ messages })
  } catch (error) {
    console.error('Failed to fetch messages:', error)
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { sender_name, sender_email, subject, content } = body

    if (!sender_name || !sender_email || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const db = getDb()
    const messageId = `msg-${uuidv4().substring(0, 8)}`

    db.prepare(`
      INSERT INTO messages (id, sender_name, sender_email, subject, content)
      VALUES (?, ?, ?, ?, ?)
    `).run(messageId, sender_name, sender_email, subject || null, content)

    // Create admin notification
    const notifId = `notif-${uuidv4().substring(0, 8)}`
    db.prepare(`
      INSERT INTO notifications (id, type, title, message, related_id)
      VALUES (?, 'new_message', ?, ?, ?)
    `).run(
      notifId,
      'New Message',
      `${sender_name} sent a message: "${subject || 'No subject'}"`,
      messageId
    )

    return NextResponse.json({ message: { id: messageId } }, { status: 201 })
  } catch (error) {
    console.error('Failed to create message:', error)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, is_read, reply } = body

    if (!id) {
      return NextResponse.json({ error: 'Missing message ID' }, { status: 400 })
    }

    const db = getDb()

    if (reply !== undefined) {
      db.prepare('UPDATE messages SET reply = ?, replied_at = CURRENT_TIMESTAMP, is_read = 1 WHERE id = ?')
        .run(reply, id)
    }

    if (is_read !== undefined) {
      db.prepare('UPDATE messages SET is_read = ? WHERE id = ?').run(is_read ? 1 : 0, id)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to update message:', error)
    return NextResponse.json({ error: 'Failed to update message' }, { status: 500 })
  }
}
