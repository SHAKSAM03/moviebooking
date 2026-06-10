'use client'

import { signOut } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface HeaderProps {
  user: {
    id: string
    name?: string | null
    email?: string | null
  }
}

export function Header({ user }: HeaderProps) {
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.refresh()
  }

  return (
    <header className="border-b border-border bg-card">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">🎬</span>
          </div>
          <span className="font-bold text-lg hidden sm:inline">MovieBook</span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link href="/bookings" className="text-sm hover:text-primary transition-colors">
            My Bookings
          </Link>
          {user.email && (
            <span className="text-sm text-muted-foreground">{user.email}</span>
          )}
          <Button onClick={handleSignOut} variant="outline" size="sm">
            Sign Out
          </Button>
        </nav>
      </div>
    </header>
  )
}
