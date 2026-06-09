import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

// Square Web Payments SDK integration
// In production, install: npm install square
// Set env vars: SQUARE_ACCESS_TOKEN, SQUARE_LOCATION_ID, SQUARE_ENVIRONMENT

export async function POST(request: Request) {
  try {
    const { reservation_id } = await request.json()

    if (!reservation_id) {
      return NextResponse.json({ error: 'Missing reservation ID' }, { status: 400 })
    }

    const db = getDb()
    const reservation = db.prepare(`
      SELECT r.*, w.price, w.start_date, w.end_date, w.week_number
      FROM reservations r
      JOIN weeks w ON r.week_id = w.id
      WHERE r.id = ?
    `).get(reservation_id) as any

    if (!reservation) {
      return NextResponse.json({ error: 'Reservation not found' }, { status: 404 })
    }

    if (reservation.status !== 'approved') {
      return NextResponse.json({ error: 'Reservation must be approved before payment' }, { status: 400 })
    }

    // Check if Square is configured
    if (!process.env.SQUARE_ACCESS_TOKEN || !process.env.SQUARE_LOCATION_ID) {
      return NextResponse.json({
        error: 'Square payment integration not configured',
        message: 'To enable online payments, configure SQUARE_ACCESS_TOKEN and SQUARE_LOCATION_ID environment variables.',
        setup_url: 'https://developer.squareup.com/apps',
      }, { status: 503 })
    }

    // TODO: Implement actual Square Web Payments SDK checkout
    // Example:
    // import { Client, Environment } from 'square'
    // const client = new Client({
    //   accessToken: process.env.SQUARE_ACCESS_TOKEN,
    //   environment: process.env.SQUARE_ENVIRONMENT === 'production' 
    //     ? Environment.Production 
    //     : Environment.Sandbox,
    // })
    //
    // const { result } = await client.checkoutApi.createCheckout({
    //   idempotencyKey: uuid(),
    //   checkout: {
    //     locationId: process.env.SQUARE_LOCATION_ID,
    //     lineItems: [{
    //       name: `Surf City House - Week ${reservation.week_number}`,
    //       quantity: '1',
    //       basePriceMoney: {
    //         amount: BigInt(reservation.price * 100),
    //         currency: 'USD',
    //     }],
    //     redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/complete`,
    //     prePopulatedData: {
    //       buyerEmail: reservation.guest_email,
    //       buyerFullName: reservation.guest_name,
    //     },
    //   },
    // })
    //
    // return NextResponse.json({ checkout_url: result.checkout?.checkoutPageUrl })

    // Placeholder response
    return NextResponse.json({
      message: 'Square integration placeholder',
      checkout_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment/placeholder?reservation=${reservation_id}`,
      amount: reservation.price,
    })
  } catch (error) {
    console.error('Payment checkout error:', error)
    return NextResponse.json({ error: 'Payment processing failed' }, { status: 500 })
  }
}
