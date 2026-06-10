'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createBooking } from '@/app/actions/bookings'

interface Seat {
  id: number
  seatNumber: string
  seatType: 'standard' | 'premium' | 'vip'
  isBooked: boolean
}

interface SeatSelectorProps {
  movieId: number
  showId: number
  seats: Seat[]
  pricePerSeat: number
}

export function SeatSelector({
  movieId,
  showId,
  seats,
  pricePerSeat,
}: SeatSelectorProps) {
  const [selectedSeats, setSelectedSeats] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  // Organize seats by row
  const seatsByRow: Record<string, Seat[]> = {}
  seats.forEach((seat) => {
    const row = seat.seatNumber.charAt(0)
    if (!seatsByRow[row]) {
      seatsByRow[row] = []
    }
    seatsByRow[row].push(seat)
  })

  // Sort rows
  const sortedRows = Object.keys(seatsByRow).sort()

  const toggleSeat = (seatId: number, isBooked: boolean) => {
    if (isBooked) return

    const newSelected = new Set(selectedSeats)
    if (newSelected.has(seatId)) {
      newSelected.delete(seatId)
    } else {
      newSelected.add(seatId)
    }
    setSelectedSeats(newSelected)
  }

  const totalPrice = selectedSeats.size * pricePerSeat

  const handleBooking = async () => {
    if (selectedSeats.size === 0) return

    setLoading(true)
    try {
      const booking = await createBooking(showId, Array.from(selectedSeats))
      router.push(`/booking/${booking.id}`)
    } catch (error) {
      console.error('Booking failed:', error)
      alert('Failed to create booking. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Seat Map */}
      <div className="lg:col-span-2">
        <div className="bg-card border border-border rounded-lg p-8">
          {/* Screen */}
          <div className="mb-8">
            <div className="text-center text-muted-foreground text-sm mb-4">
              SCREEN
            </div>
            <div className="h-2 bg-muted rounded-full mx-auto max-w-md"></div>
          </div>

          {/* Seats */}
          <div className="space-y-4">
            {sortedRows.map((row) => (
              <div
                key={row}
                className="flex items-center justify-center gap-2 flex-wrap"
              >
                <span className="w-6 text-center font-semibold text-sm">{row}</span>
                <div className="flex gap-2 flex-wrap justify-center flex-1">
                  {seatsByRow[row]
                    .sort((a, b) => {
                      const numA = parseInt(a.seatNumber.slice(1))
                      const numB = parseInt(b.seatNumber.slice(1))
                      return numA - numB
                    })
                    .map((seat) => (
                      <button
                        key={seat.id}
                        onClick={() => toggleSeat(seat.id, seat.isBooked)}
                        disabled={seat.isBooked}
                        className={`w-8 h-8 rounded-md text-xs font-semibold transition-colors flex items-center justify-center ${
                          seat.isBooked
                            ? 'bg-muted text-muted-foreground cursor-not-allowed'
                            : selectedSeats.has(seat.id)
                              ? 'bg-primary text-primary-foreground'
                              : seat.seatType === 'vip'
                                ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                                : seat.seatType === 'premium'
                                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                                  : 'bg-green-500 text-white hover:bg-green-600'
                        }`}
                        title={seat.seatNumber}
                      >
                        {seat.seatNumber.slice(1)}
                      </button>
                    ))}
                </div>
                <span className="w-6 text-center font-semibold text-sm">{row}</span>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-8 pt-8 border-t border-border flex flex-wrap gap-4 justify-center text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-500"></div>
              <span>Standard</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-500"></div>
              <span>Premium</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-yellow-500"></div>
              <span>VIP</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-muted"></div>
              <span>Booked</span>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Sidebar */}
      <div className="lg:col-span-1">
        <div className="bg-card border border-border rounded-lg p-6 sticky top-4 space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Selected Seats</h3>
            {selectedSeats.size === 0 ? (
              <p className="text-muted-foreground text-sm">No seats selected</p>
            ) : (
              <div className="space-y-1">
                {Array.from(selectedSeats)
                  .map((seatId) => {
                    const seat = seats.find((s) => s.id === seatId)
                    return seat?.seatNumber
                  })
                  .sort()
                  .map((seatNum) => (
                    <div key={seatNum} className="text-sm">
                      {seatNum}
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex justify-between mb-2">
              <span>Seats ({selectedSeats.size})</span>
              <span>₹{(selectedSeats.size * pricePerSeat).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>₹{totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <Button
            onClick={handleBooking}
            disabled={selectedSeats.size === 0 || loading}
            className="w-full"
          >
            {loading ? 'Processing...' : `Continue to Payment`}
          </Button>

          <Button variant="outline" className="w-full" asChild>
            <Link href={`/movies/${movieId}`}>Change Show</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
