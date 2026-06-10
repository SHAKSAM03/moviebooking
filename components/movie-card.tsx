import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface MovieCardProps {
  movie: {
    id: number
    title: string
    genre: string
    durationMinutes: number
    rating?: string | null
    posterUrl?: string | null
    language?: string | null
  }
}

export function MovieCard({ movie }: MovieCardProps) {
  return (
    <div className="rounded-lg overflow-hidden border border-border bg-card hover:shadow-lg transition-shadow">
      {/* Poster */}
      <div className="relative w-full h-48 bg-muted flex items-center justify-center overflow-hidden">
        {movie.posterUrl ? (
          <Image
            src={movie.posterUrl}
            alt={movie.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="text-6xl">🎬</div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-lg line-clamp-2 mb-2">{movie.title}</h3>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary">{movie.genre}</Badge>
            {movie.language && (
              <Badge variant="outline">{movie.language}</Badge>
            )}
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{movie.durationMinutes} mins</span>
            {movie.rating && <span>⭐ {movie.rating}</span>}
          </div>
        </div>

        <Link href={`/movies/${movie.id}`} className="w-full">
          <Button className="w-full">Book Tickets</Button>
        </Link>
      </div>
    </div>
  )
}
