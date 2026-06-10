'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { loadStripe } from '@stripe/stripe-js'

interface BookingPaymentProps {
  bookingId: number
  amount: string
}

export function BookingPayment({ bookingId, amount }: BookingPaymentProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const numericAmount = parseFloat(amount)

  const handlePayment = async () => {
    setLoading(true)
    setError(null)

    try {
      // Create checkout session
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          amount: numericAmount,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Payment failed')
      }

      const { sessionId } = await response.json()

      // Redirect to Stripe checkout
      const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
      if (!stripe) throw new Error('Failed to initialize Stripe')

      const { error: stripeError } = await stripe.redirectToCheckout({
        sessionId,
      })

      if (stripeError) {
        throw new Error(stripeError.message)
      }
    } catch (error) {
      console.error('Payment error:', error)
      setError(
        error instanceof Error ? error.message : 'Payment failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Complete Your Payment</CardTitle>
        <CardDescription>
          Securely complete your booking payment through Stripe
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex justify-between">
            <span className="text-foreground font-medium">Total Amount</span>
            <span className="text-2xl font-bold">₹{numericAmount.toFixed(2)}</span>
          </div>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <Button
          onClick={handlePayment}
          disabled={loading}
          className="w-full"
          size="lg"
        >
          {loading ? 'Redirecting to Payment...' : `Proceed to Payment`}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          You will be securely redirected to Stripe to complete your payment.
        </p>
      </CardContent>
    </Card>
  )
}
