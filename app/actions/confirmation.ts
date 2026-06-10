'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { bookings, bookingSeats, shows, movies, screens, cinemas, seats } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { headers } from 'next/headers'
import { sendBookingConfirmation } from '@/lib/email'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getBookingDetails(bookingId: number) {
  const userId = await getUserId()

  const [booking] = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.id, bookingId), eq(bookings.userId, userId)))

  if (!booking) throw new Error('Booking not found')

  const [show] = await db
    .select()
    .from(shows)
    .where(eq(shows.id, booking.showId))

  const [movie] = await db
    .select()
    .from(movies)
    .where(eq(movies.id, show.movieId))

  const [screen] = await db
    .select()
    .from(screens)
    .where(eq(screens.id, show.screenId))

  const [cinema] = await db
    .select()
    .from(cinemas)
    .where(eq(cinemas.id, screen.cinemaId))

  const bookingSeatsData = await db
    .select()
    .from(bookingSeats)
    .where(eq(bookingSeats.bookingId, bookingId))

  const seatIds = bookingSeatsData.map((bs) => bs.seatId)
  const seatDetails = await db
    .select()
    .from(seats)
    .where(seats.id.inArray(seatIds))

  return {
    booking,
    show,
    movie,
    cinema,
    seats: seatDetails.map((s) => s.seatNumber),
  }
}

export async function sendConfirmationEmail(bookingId: number) {
  const userId = await getUserId()

  const [booking] = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.id, bookingId), eq(bookings.userId, userId)))

  if (!booking) throw new Error('Booking not found')

  const details = await getBookingDetails(bookingId)

  // Get current user email
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.email) throw new Error('User email not found')

  const showTime = new Date(details.show.showTime).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const confirmationData = {
    email: session.user.email,
    bookingId,
    movieTitle: details.movie.title,
    cinemaName: details.cinema.name,
    showTime,
    seats: details.seats,
    totalAmount: parseFloat(booking.totalAmount),
    bookingDate: new Date(booking.createdAt).toLocaleString('en-IN'),
  }

  return sendBookingConfirmation(confirmationData)
}
