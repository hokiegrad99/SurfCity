// Email notification service
// In production, replace with actual email service (e.g., Resend, SendGrid, Nodemailer)

export interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  // Placeholder implementation - logs to console
  // To enable real emails, configure one of:
  // 1. Resend: npm install resend
  // 2. SendGrid: npm install @sendgrid/mail
  // 3. Nodemailer: npm install nodemailer
  
  console.log('📧 Email notification:', {
    to: options.to,
    subject: options.subject,
    timestamp: new Date().toISOString(),
  })

  // TODO: Replace with actual email sending
  // Example with Resend:
  // import { Resend } from 'resend'
  // const resend = new Resend(process.env.RESEND_API_KEY)
  // await resend.emails.send({ from: 'notifications@surfcityhouse.com', ...options })

  return true
}

export async function sendReservationNotification(
  adminEmail: string,
  guestName: string,
  weekNumber: number,
  startDate: string,
  endDate: string,
  price: number
): Promise<boolean> {
  return sendEmail({
    to: adminEmail,
    subject: `New Reservation Request - Week ${weekNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0c4a6e;">New Reservation Request</h2>
        <p>A new rental request has been submitted for Surf City House:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Guest:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${guestName}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Week:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${weekNumber}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Dates:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${startDate} to ${endDate}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Price:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">$${price.toLocaleString()}</td></tr>
        </table>
        <p><a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/reservations" style="background-color: #0369a1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">Review Request</a></p>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">This is an automated notification from Surf City House.</p>
      </div>
    `,
  })
}

export async function sendGuestConfirmation(
  guestEmail: string,
  guestName: string,
  weekNumber: number,
  startDate: string,
  endDate: string,
  status: 'submitted' | 'approved' | 'rejected'
): Promise<boolean> {
  const statusMessages = {
    submitted: 'Your rental request has been received and is pending approval.',
    approved: 'Great news! Your rental request has been approved.',
    rejected: 'We regret to inform you that your rental request was not approved.',
  }

  const statusColors = {
    submitted: '#f59e0b',
    approved: '#10b981',
    rejected: '#ef4444',
  }

  return sendEmail({
    to: guestEmail,
    subject: `Surf City House - Reservation ${status.charAt(0).toUpperCase() + status.slice(1)}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0c4a6e;">Reservation Update</h2>
        <p>Dear ${guestName},</p>
        <div style="background-color: ${statusColors[status]}15; border-left: 4px solid ${statusColors[status]}; padding: 16px; margin: 20px 0;">
          <p style="margin: 0; font-weight: bold;">${statusMessages[status]}</p>
        </div>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Week:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${weekNumber}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Dates:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${startDate} to ${endDate}</td></tr>
        </table>
        ${status === 'approved' ? '<p>Please proceed with payment to confirm your reservation.</p>' : ''}
        <p style="color: #666; font-size: 12px; margin-top: 20px;">Thank you for choosing Surf City House.</p>
      </div>
    `,
  })
}
