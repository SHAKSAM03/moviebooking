'use server'

import { db } from '@/lib/db'
import { shows, seats, bookingSeats, bookings } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'

export async function getShowById(showId: number) {
  const [show] = await db.select().from(shows).where(eq(shows.id, showId))
  return show || null
}

export async function getShowSeats(showId: number) {
  const [show] = await db.select().from(shows).where(eq(shows.id, showId))
  if (!show) return []

  const screenSeats = await db
    .select({
      id: seats.id,
      seatNumber: seats.seatNumber,
      seatType: seats.seatType,
      isBooked: bookingSeats.id,
    })
    .from(seats)
    .leftJoin(
      bookingSeats,
      and(
        eq(seats.id, bookingSeats.seatId),
        eq(
          bookingSeats.bookingId,
          db
            .select({ id: bookings.id })
            .from(bookings)
            .where(and(eq(bookings.showId, showId), eq(bookings.status, 'confirmed')))
            .limit(1)
        )
      )
    )
    .where(eq(seats.screenId, show.screenId))

  return screenSeats
}

export async function getSeatsByScreenAndShow(
  screenId: number,
  showId: number
) {
  // Get all seats for the screen
  const allSeats = await db
    .select()
    .from(seats)
    .where(eq(seats.screenId, screenId))

  // Get booked seats for this show
  const bookedSeatsData = await db
    .select({ seatId: bookingSeats.seatId })
    .from(bookingSeats)
    .innerJoin(bookings, eq(bookingSeats.bookingId, bookings.id))
    .where(and(eq(bookings.showId, showId), eq(bookings.status, 'confirmed')))

  const bookedSeatIds = new Set(bookedSeatsData.map((bs) => bs.seatId))

  return allSeats.map((seat) => ({
    ...seat,
    isBooked: bookedSeatIds.has(seat.id),
  }))
}
