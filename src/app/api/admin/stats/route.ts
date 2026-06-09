import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = getDb()

    const stats = {
      totalWeeks: (db.prepare('SELECT COUNT(*) as count FROM weeks').get() as any).count,
      availableWeeks: (db.prepare("SELECT COUNT(*) as count FROM weeks WHERE status = 'available'").get() as any).count,
      pendingReservations: (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'pending'").get() as any).count,
      approvedReservations: (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'approved'").get() as any).count,
      totalRevenue: (db.prepare("SELECT COALESCE(SUM(total_price), 0) as total FROM reservations WHERE status = 'approved' AND payment_status = 'paid'").get() as any).total,
      unreadMessages: (db.prepare('SELECT COUNT(*) as count FROM messages WHERE is_read = 0').get() as any).count,
      unreadNotifications: (db.prepare('SELECT COUNT(*) as count FROM notifications WHERE is_read = 0').get() as any).count,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Failed to fetch stats:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
