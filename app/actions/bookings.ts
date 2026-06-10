'use server'

import { db } from '@/lib/db'
import { bookings, bookingSeats, seats, shows } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { getUserId } from './user'
import { revalidatePath } from 'next/cache'

export async function createBooking(showId: number, selectedSeatIds: number[]) {
  const userId = await getUserId()

  const [show] = await db.select().from(shows).where(eq(shows.id, showId))
  if (!show) throw new Error('Show not found')

  // Calculate total amount
  const pricePerSeat = parseFloat(show.pricePerSeat)
  const totalAmount = pricePerSeat * selectedSeatIds.length

  // Create booking
  const [booking] = await db
    .insert(bookings)
    .values({
      userId,
      showId,
      totalAmount: totalAmount.toString(),
      status: 'pending',
      paymentStatus: 'pending',
    })
    .returning()

  // Add seats to booking
  for (const seatId of selectedSeatIds) {
    await db.insert(bookingSeats).values({
      bookingId: booking.id,
      seatId,
      pricePerSeat: pricePerSeat.toString(),
    })
  }

  revalidatePath('/bookings')
  return booking
}

export async function getUserBookings() {
  const userId = await getUserId()

  return await db
    .select()
    .from(bookings)
    .where(eq(bookings.userId, userId))
    .orderBy(desc(bookings.createdAt))
}

export async function getBookingById(bookingId: number) {
  const userId = await getUserId()

  const [booking] = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.id, bookingId), eq(bookings.userId, userId)))

  if (!booking) throw new Error('Booking not found')

  const bookingSeatsData = await db
    .select()
    .from(bookingSeats)
    .where(eq(bookingSeats.bookingId, bookingId))

  return { ...booking, seats: bookingSeatsData }
}

export async function confirmBooking(bookingId: number) {
  const userId = await getUserId()

  const [updated] = await db
    .update(bookings)
    .set({ status: 'confirmed', paymentStatus: 'completed' })
    .where(and(eq(bookings.id, bookingId), eq(bookings.userId, userId)))
    .returning()

  revalidatePath('/bookings')
  return updated
}

export async function cancelBooking(bookingId: number) {
  const userId = await getUserId()

  const [updated] = await db
    .update(bookings)
    .set({ status: 'cancelled' })
    .where(and(eq(bookings.id, bookingId), eq(bookings.userId, userId)))
    .returning()

  revalidatePath('/bookings')
  return updated
}
