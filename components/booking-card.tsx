'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface BookingCardProps {
  booking: {
    id: number
    showId: number
    totalAmount: string
    status: string
    paymentStatus: string | null
    createdAt: Date | string
  }
}

export function BookingCard({ booking }: BookingCardProps) {
  const formatDate = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-500'
      case 'pending':
        return 'bg-yellow-500'
      case 'cancelled':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6 flex items-center justify-between">
      <div className="space-y-2 flex-1">
        <div className="flex items-center gap-3">
          <h3 className="font-semibold text-lg">Booking #{booking.id}</h3>
          <Badge className={getStatusColor(booking.status)}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {formatDate(booking.createdAt)}
        </p>
        <p className="text-lg font-bold">₹{parseFloat(booking.totalAmount).toFixed(2)}</p>
      </div>

      <div className="flex gap-2">
        <Button asChild variant="outline">
          <Link href={`/bookings/${booking.id}`}>View Details</Link>
        </Button>
      </div>
    </div>
  )
}
