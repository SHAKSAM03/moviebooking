import nodemailer from 'nodemailer'

// For development, use Ethereal Email (a test service)
// For production, configure your email service

let transporter: nodemailer.Transporter

async function getTransporter() {
  if (transporter) return transporter

  if (process.env.EMAIL_SERVICE === 'smtp') {
    // Use SMTP configuration
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    })
  } else {
    // Use Ethereal Email for testing
    const testAccount = await nodemailer.createTestAccount()
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    })
  }

  return transporter
}

interface BookingConfirmationData {
  email: string
  bookingId: number
  movieTitle: string
  cinemaName: string
  showTime: string
  seats: string[]
  totalAmount: number
  bookingDate: string
}

export async function sendBookingConfirmation(data: BookingConfirmationData) {
  try {
    const transporter = await getTransporter()

    const seatsText = data.seats.join(', ')
    const htmlContent = `
      <h2>Booking Confirmation</h2>
      <p>Your movie ticket booking has been confirmed!</p>
      
      <h3>Booking Details</h3>
      <ul>
        <li><strong>Booking ID:</strong> ${data.bookingId}</li>
        <li><strong>Movie:</strong> ${data.movieTitle}</li>
        <li><strong>Cinema:</strong> ${data.cinemaName}</li>
        <li><strong>Show Time:</strong> ${data.showTime}</li>
        <li><strong>Seats:</strong> ${seatsText}</li>
        <li><strong>Total Amount:</strong> ₹${data.totalAmount.toFixed(2)}</li>
        <li><strong>Booking Date:</strong> ${data.bookingDate}</li>
      </ul>
      
      <p>Thank you for booking with MovieBook!</p>
      <p>Please arrive at the cinema 15 minutes before the show time.</p>
    `

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'MovieBook <noreply@moviebook.com>',
      to: data.email,
      subject: `Booking Confirmation - ${data.movieTitle}`,
      html: htmlContent,
    })

    console.log('Email sent:', info.response)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Email sending failed:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function sendBookingCancellation(email: string, bookingId: number) {
  try {
    const transporter = await getTransporter()

    const htmlContent = `
      <h2>Booking Cancellation</h2>
      <p>Your booking (ID: ${bookingId}) has been cancelled.</p>
      <p>Your refund will be processed within 5-7 business days.</p>
    `

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'MovieBook <noreply@moviebook.com>',
      to: email,
      subject: 'Booking Cancellation Confirmation',
      html: htmlContent,
    })

    console.log('Cancellation email sent:', info.response)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Cancellation email sending failed:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
