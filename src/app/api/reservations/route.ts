import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'
import { sendReservationNotification, sendGuestConfirmation } from '@/lib/email'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || undefined
    const db = getDb()

    let query = `
      SELECT r.*, w.start_date, w.end_date, w.week_number, w.year, w.price as week_price
      FROM reservations r
      JOIN weeks w ON r.week_id = w.id
    `
    const params: any[] = []

    if (status) {
      query += ' WHERE r.status = ?'
      params.push(status)
    }
    query += ' ORDER BY r.created_at DESC'

    const reservations = db.prepare(query).all(...params)
    return NextResponse.json({ reservations })
  } catch (error) {
    console.error('Failed to fetch reservations:', error)
    return NextResponse.json({ error: 'Failed to fetch reservations' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { week_id, guest_name, guest_email, guest_phone, num_guests, special_requests } = body

    if (!week_id || !guest_name || !guest_email) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const db = getDb()

    // Check week availability
    const week = db.prepare('SELECT * FROM weeks WHERE id = ?').get(week_id) as any
    if (!week) {
      return NextResponse.json({ error: 'Week not found' }, { status: 404 })
    }
    if (week.status !== 'available') {
      return NextResponse.json({ error: 'This week is no longer available' }, { status: 409 })
    }

    // Create reservation
    const reservationId = `res-${uuidv4().substring(0, 8)}`
    db.prepare(`
      INSERT INTO reservations (id, week_id, guest_name, guest_email, guest_phone, num_guests, special_requests, status, total_price)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `).run(reservationId, week_id, guest_name, guest_email, guest_phone || null, num_guests || null, special_requests || null, week.price)

    // Update week status to pending
    db.prepare('UPDATE weeks SET status = ? WHERE id = ?').run('pending', week_id)    // Create notification for admin
    const notifId = `notif-${uuidv4().substring(0, 8)}`
    db.prepare(
      `INSERT INTO notifications (id, type, title, message, related_id) VALUES (?, 'reservation_request', ?, ?, ?)`
    ).run(
      notifId,
      'New Reservation Request',
      `${guest_name} has requested to book Week ${week.week_number} (${week.start_date} to ${week.end_date}) for $${week.price?.toLocaleString()}.`,
      reservationId
    )

    // Send email notifications
    const adminEmail = 'admin@surfcityhouse.com'
    sendReservationNotification(adminEmail, guest_name, week.week_number, week.start_date, week.end_date, week.price).catch(console.error)
    sendGuestConfirmation(guest_email, guest_name, week.week_number, week.start_date, week.end_date, 'submitted').catch(console.error)

    return NextResponse.json({ reservation: { id: reservationId, status: 'pending' } }, { status: 201 })
  } catch (error) {
    console.error('Failed to create reservation:', error)
    return NextResponse.json({ error: 'Failed to create reservation' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, status, admin_notes, total_price } = body

    if (!id) {
      return NextResponse.json({ error: 'Missing reservation ID' }, { status: 400 })
    }

    const db = getDb()
    const reservation = db.prepare('SELECT r.*, w.week_number, w.start_date, w.end_date, w.price FROM reservations r JOIN weeks w ON r.week_id = w.id WHERE r.id = ?').get(id) as any

    if (!reservation) {
      return NextResponse.json({ error: 'Reservation not found' }, { status: 404 })
    }

    // Update reservation
    if (status) {
      db.prepare('UPDATE reservations SET status = ?, admin_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(status, admin_notes || reservation.admin_notes, id)      // Update week status based on reservation status
      if (status === 'approved') {
        db.prepare('UPDATE weeks SET status = ? WHERE id = ?').run('reserved', reservation.week_id)

        // Notify guest
        const notifId = `notif-${uuidv4().substring(0, 8)}`
        db.prepare(
          `INSERT INTO notifications (id, type, title, message, related_id) VALUES (?, 'reservation_approved', ?, ?, ?)`
        ).run(
          notifId,
          'Reservation Approved',
          `Your reservation for Week ${reservation.week_number} has been approved! Please proceed with payment.`,
          id
        )
        sendGuestConfirmation(reservation.guest_email, reservation.guest_name, reservation.week_number, reservation.start_date, reservation.end_date, 'approved').catch(console.error)
      } else if (status === 'rejected') {
        db.prepare('UPDATE weeks SET status = ? WHERE id = ?').run('available', reservation.week_id)

        const notifId = `notif-${uuidv4().substring(0, 8)}`
        db.prepare(
          `INSERT INTO notifications (id, type, title, message, related_id) VALUES (?, 'reservation_rejected', ?, ?, ?)`
        ).run(
          notifId,
          'Reservation Update',
          `Your reservation request for Week ${reservation.week_number} was not approved.`,
          id
        )
        sendGuestConfirmation(reservation.guest_email, reservation.guest_name, reservation.week_number, reservation.start_date, reservation.end_date, 'rejected').catch(console.error)
      }
    }

    if (total_price !== undefined) {
      db.prepare('UPDATE reservations SET total_price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(total_price, id)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to update reservation:', error)
    return NextResponse.json({ error: 'Failed to update reservation' }, { status: 500 })
  }
}
