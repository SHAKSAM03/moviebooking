'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { movies, cinemas, screens, shows, bookings } from '@/lib/db/schema'
import { eq, desc, and } from 'drizzle-orm'
import { headers } from 'next/headers'

async function getAdminUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  // In production, check user role in database
  return session.user
}

export async function getAllMovies() {
  await getAdminUser()
  return db.select().from(movies).orderBy(desc(movies.createdAt))
}

export async function createMovie(data: {
  title: string
  description: string
  genre: string
  durationMinutes: number
  releaseDate: string
  posterUrl?: string
  rating?: string
  language: string
}) {
  await getAdminUser()

  const [movie] = await db
    .insert(movies)
    .values({
      ...data,
      rating: data.rating ? parseFloat(data.rating) : undefined,
      releaseDate: new Date(data.releaseDate),
    })
    .returning()

  return movie
}

export async function updateMovie(id: number, data: Partial<typeof movies.$inferInsert>) {
  await getAdminUser()

  const [movie] = await db.update(movies).set(data).where(eq(movies.id, id)).returning()

  return movie
}

export async function deleteMovie(id: number) {
  await getAdminUser()
  await db.delete(movies).where(eq(movies.id, id))
}

export async function getAllCinemas() {
  await getAdminUser()
  return db.select().from(cinemas).orderBy(desc(cinemas.createdAt))
}

export async function createCinema(data: {
  name: string
  city: string
  address: string
  phoneNumber?: string
  email?: string
}) {
  await getAdminUser()

  const [cinema] = await db.insert(cinemas).values(data).returning()

  return cinema
}

export async function updateCinema(id: number, data: Partial<typeof cinemas.$inferInsert>) {
  await getAdminUser()

  const [cinema] = await db.update(cinemas).set(data).where(eq(cinemas.id, id)).returning()

  return cinema
}

export async function getAllShows() {
  await getAdminUser()

  const showData = await db
    .select()
    .from(shows)
    .orderBy(desc(shows.showTime))

  return showData
}

export async function createShow(data: {
  movieId: number
  screenId: number
  showTime: string
  pricePerSeat: string
  totalSeatsAvailable: number
}) {
  await getAdminUser()

  const [show] = await db
    .insert(shows)
    .values({
      ...data,
      showTime: new Date(data.showTime),
      pricePerSeat: parseFloat(data.pricePerSeat),
    })
    .returning()

  return show
}

export async function getAllBookings() {
  await getAdminUser()

  const bookingsData = await db
    .select()
    .from(bookings)
    .orderBy(desc(bookings.createdAt))

  return bookingsData
}

export async function getBookingStats() {
  await getAdminUser()

  const totalBookings = await db.select().from(bookings)
  const confirmedBookings = await db
    .select()
    .from(bookings)
    .where(eq(bookings.status, 'confirmed'))

  const totalRevenue = totalBookings.reduce((sum, b) => sum + parseFloat(b.totalAmount), 0)

  return {
    totalBookings: totalBookings.length,
    confirmedBookings: confirmedBookings.length,
    totalRevenue,
    averageBookingValue: totalBookings.length > 0 ? totalRevenue / totalBookings.length : 0,
  }
}
