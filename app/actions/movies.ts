'use server'

import { db } from '@/lib/db'
import { movies, shows, cinemas, screens } from '@/lib/db/schema'
import { eq, and, gte } from 'drizzle-orm'

export async function getMovies() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return await db
    .select()
    .from(movies)
    .where(and(eq(movies.isActive, true), gte(movies.releaseDate, today.toISOString().split('T')[0])))
}

export async function getMovieById(movieId: number) {
  const [movie] = await db.select().from(movies).where(eq(movies.id, movieId))
  return movie || null
}

export async function getShowsByMovie(movieId: number) {
  return await db
    .select({
      id: shows.id,
      movieId: shows.movieId,
      screenId: shows.screenId,
      showTime: shows.showTime,
      pricePerSeat: shows.pricePerSeat,
      totalSeatsAvailable: shows.totalSeatsAvailable,
      bookedSeats: shows.bookedSeats,
      cinemaName: cinemas.name,
      cinemaCity: cinemas.city,
      cinemaId: cinemas.id,
    })
    .from(shows)
    .innerJoin(screens, eq(shows.screenId, screens.id))
    .innerJoin(cinemas, eq(screens.cinemaId, cinemas.id))
    .where(and(eq(shows.movieId, movieId), eq(shows.isActive, true)))
}

export async function getCinemas() {
  return await db.select().from(cinemas).where(eq(cinemas.isActive, true))
}

export async function getCinemasInCity(city: string) {
  return await db
    .select()
    .from(cinemas)
    .where(and(eq(cinemas.city, city), eq(cinemas.isActive, true)))
}
