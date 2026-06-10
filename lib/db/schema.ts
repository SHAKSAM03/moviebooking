import {
  pgTable,
  serial,
  text,
  timestamp,
  boolean,
  decimal,
  integer,
  uniqueIndex,
  date,
  jsonb,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ============= Better Auth Tables =============

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  name: text('name'),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  expiresAt: timestamp('expiresAt'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt'),
  updatedAt: timestamp('updatedAt'),
})

// ============= App Tables =============

export const movies = pgTable('movies', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  genre: text('genre').notNull(),
  durationMinutes: integer('durationMinutes').notNull(),
  releaseDate: date('releaseDate').notNull(),
  posterUrl: text('posterUrl'),
  rating: decimal('rating', { precision: 3, scale: 1 }),
  language: text('language'),
  isActive: boolean('isActive').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const cinemas = pgTable('cinemas', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  city: text('city').notNull(),
  address: text('address').notNull(),
  phoneNumber: text('phoneNumber'),
  email: text('email'),
  isActive: boolean('isActive').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const screens = pgTable('screens', {
  id: serial('id').primaryKey(),
  cinemaId: integer('cinemaId').notNull(),
  screenNumber: integer('screenNumber').notNull(),
  totalSeats: integer('totalSeats').notNull(),
  seatLayout: jsonb('seatLayout'),
  isActive: boolean('isActive').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const shows = pgTable('shows', {
  id: serial('id').primaryKey(),
  movieId: integer('movieId').notNull(),
  screenId: integer('screenId').notNull(),
  showTime: timestamp('showTime').notNull(),
  pricePerSeat: decimal('pricePerSeat', { precision: 10, scale: 2 }).notNull(),
  totalSeatsAvailable: integer('totalSeatsAvailable').notNull(),
  bookedSeats: integer('bookedSeats').notNull().default(0),
  isActive: boolean('isActive').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const seats = pgTable(
  'seats',
  {
    id: serial('id').primaryKey(),
    screenId: integer('screenId').notNull(),
    seatNumber: text('seatNumber').notNull(),
    seatType: text('seatType').notNull(), // 'standard', 'premium', 'vip'
    isActive: boolean('isActive').notNull().default(true),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => [uniqueIndex('unique_screen_seat').on(table.screenId, table.seatNumber)]
)

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  showId: integer('showId').notNull(),
  totalAmount: decimal('totalAmount', { precision: 10, scale: 2 }).notNull(),
  status: text('status').notNull().default('pending'), // 'pending', 'confirmed', 'cancelled'
  paymentId: text('paymentId'),
  paymentStatus: text('paymentStatus'), // 'pending', 'completed', 'failed'
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const bookingSeats = pgTable(
  'booking_seats',
  {
    id: serial('id').primaryKey(),
    bookingId: integer('bookingId').notNull(),
    seatId: integer('seatId').notNull(),
    pricePerSeat: decimal('pricePerSeat', { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => [uniqueIndex('unique_booking_seat').on(table.bookingId, table.seatId)]
)

// ============= Relations =============

export const moviesRelations = relations(movies, ({ many }) => ({
  shows: many(shows),
}))

export const showsRelations = relations(shows, ({ one, many }) => ({
  movie: one(movies, { fields: [shows.movieId], references: [movies.id] }),
  screen: one(screens, { fields: [shows.screenId], references: [screens.id] }),
  bookings: many(bookings),
  seats: many(seats),
}))

export const cinemasRelations = relations(cinemas, ({ many }) => ({
  screens: many(screens),
}))

export const screensRelations = relations(screens, ({ one, many }) => ({
  cinema: one(cinemas, { fields: [screens.cinemaId], references: [cinemas.id] }),
  shows: many(shows),
  seats: many(seats),
}))

export const seatsRelations = relations(seats, ({ one, many }) => ({
  screen: one(screens, { fields: [seats.screenId], references: [screens.id] }),
  bookingSeats: many(bookingSeats),
}))

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  user: one(user, { fields: [bookings.userId], references: [user.id] }),
  show: one(shows, { fields: [bookings.showId], references: [shows.id] }),
  bookingSeats: many(bookingSeats),
}))

export const bookingSeatsRelations = relations(bookingSeats, ({ one }) => ({
  booking: one(bookings, { fields: [bookingSeats.bookingId], references: [bookings.id] }),
  seat: one(seats, { fields: [bookingSeats.seatId], references: [seats.id] }),
}))
