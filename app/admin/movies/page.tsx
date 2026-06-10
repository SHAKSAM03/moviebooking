import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { getAllMovies } from '@/app/actions/admin'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata = {
  title: 'Manage Movies - MovieBook Admin',
}

export default async function AdminMoviesPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const movies = await getAllMovies()

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Manage Movies</h1>
              <p className="text-muted-foreground">Add, edit, and remove movies from your catalog</p>
            </div>
            <div className="flex gap-2">
              <Link href="/admin">
                <Button variant="outline">Back</Button>
              </Link>
              <Link href="/admin/movies/new">
                <Button>Add New Movie</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {movies.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No movies found</p>
            <Link href="/admin/movies/new">
              <Button>Add First Movie</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {movies.map((movie) => (
              <Card key={movie.id}>
                <CardHeader>
                  {movie.posterUrl && (
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                  )}
                  <CardTitle>{movie.title}</CardTitle>
                  <CardDescription>{movie.genre}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm space-y-2">
                    <p>
                      <strong>Rating:</strong> {movie.rating || 'N/A'}
                    </p>
                    <p>
                      <strong>Duration:</strong> {movie.durationMinutes} mins
                    </p>
                    <p>
                      <strong>Language:</strong> {movie.language}
                    </p>
                    <p>
                      <strong>Release:</strong> {new Date(movie.releaseDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/admin/movies/${movie.id}/edit`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        Edit
                      </Button>
                    </Link>
                    <Button variant="destructive" className="flex-1">
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
