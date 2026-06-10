'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Show {
  id: number
  showTime: Date | string
  pricePerSeat: string
  totalSeatsAvailable: number
  bookedSeats: number
}

interface ShowSelectorProps {
  movieId: number
  shows: Show[]
  cinemaId: number
}

export function ShowSelector({ movieId, shows, cinemaId }: ShowSelectorProps) {
  const formatTime = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  // Group shows by date
  const showsByDate: Record<string, Show[]> = {}
  shows.forEach((show) => {
    const dateKey = formatDate(show.showTime)
    if (!showsByDate[dateKey]) {
      showsByDate[dateKey] = []
    }
    showsByDate[dateKey].push(show)
  })

  return (
    <div className="space-y-4">
      {Object.entries(showsByDate).map(([dateKey, dateShows]) => (
        <div key={dateKey} className="border border-border rounded-lg p-4">
          <h4 className="font-semibold text-sm text-muted-foreground mb-3">{dateKey}</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {dateShows.map((show) => {
              const availableSeats = show.totalSeatsAvailable - show.bookedSeats
              const isSoldOut = availableSeats === 0

              return (
                <Link
                  key={show.id}
                  href={`/movies/${movieId}/shows/${show.id}/seats`}
                >
                  <Button
                    variant={isSoldOut ? 'outline' : 'default'}
                    disabled={isSoldOut}
                    className="w-full"
                  >
                    <div className="flex flex-col items-center gap-1">
                      <span className="font-semibold">{formatTime(show.showTime)}</span>
                      <span className="text-xs">
                        {isSoldOut ? 'Sold Out' : `${availableSeats} seats`}
                      </span>
                    </div>
                  </Button>
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
